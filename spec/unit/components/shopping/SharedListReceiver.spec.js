import { flushPromises } from '@vue/test-utils';
import { createPinia } from 'pinia';
import { createMemoryHistory, createRouter } from 'vue-router';
import { mountWithPlugins } from '../../../helpers/mount';
import recipesApi from '@/api/recipes-api';
import SharedListReceiver from '@/components/shopping/SharedListReceiver.vue';
import { useShoppingListStore } from '@/store/shopping-list';

const toast = vi.hoisted(() => ({ success: vi.fn(), danger: vi.fn() }));
vi.mock('@feral-auth/vue-components', async importOriginal => ({ ...await importOriginal(), useToast: () => toast }));
vi.mock('@/api/recipes-api', () => ({ default: { getRecipeById: vi.fn() } }));

const recipeOf = recipeId => ({
    recipeId, recipeName: recipeId, ingredients: [{ name: `${recipeId} flour`, notes: '', quantity: { value: 1, kind: 'cups' } }],
});
const failure = status => Object.assign(new Error('failed'), { status });

async function open(query, { own = [] } = {}) {
    const router = createRouter({
        history: createMemoryHistory(),
        routes: [{ path: '/:any(.*)*', component: { render: () => null } }],
    });
    await router.push(`/shopping-list${query}`);
    const pinia = createPinia();
    const store = useShoppingListStore(pinia);
    own.forEach(item => store.addItem(item));
    const wrapper = mountWithPlugins(SharedListReceiver, { global: { plugins: [pinia, router] } });
    await flushPromises();

    return {
        wrapper,
        router,
        asks: () => wrapper.findComponent({ name: 'FrDialog' }).props('modelValue'),
        // The dialog is in the document's body
        press: async (name) => {
            [...document.querySelectorAll('button')].find(button => button.textContent.trim() === name).click();
            await flushPromises();
        },
        names: () => store.lines.map(({ name }) => name),
        address: () => router.currentRoute.value.fullPath,
        // A navigation outlasts a flush of promises
        addressIs: path => vi.waitFor(() => expect(router.currentRoute.value.fullPath).toBe(path)),
    };
}

describe('SharedListReceiver', () => {
    let page;

    beforeEach(() => {
        localStorage.clear();
        vi.clearAllMocks();
        vi.spyOn(console, 'error').mockImplementation(() => {});
        recipesApi.getRecipeById.mockImplementation(async id => recipeOf(id));
    });

    afterEach(() => {
        page.wrapper.unmount();
        vi.restoreAllMocks();
    });

    it('does nothing for an address with no list', async () => {
        page = await open('', { own: ['Bread'] });

        expect(recipesApi.getRecipeById).not.toHaveBeenCalled();
        expect(page.asks()).toBe(false);
    });

    it('takes a list in at its scales with no question when there is none yet', async () => {
        page = await open('?recipe=pie:2&recipe=cake&item=Milk');

        expect(recipesApi.getRecipeById.mock.calls).toEqual([['pie', 2], ['cake', 1]]);
        expect(page.names()).toEqual(['cake flour', 'Milk', 'pie flour']);
        await page.addressIs('/shopping-list');
        expect(toast.success).toHaveBeenCalledWith('Shared list added');
    });

    it.each([
        ['Add to mine', ['Bread', 'pie flour']],
        ['Replace mine', ['pie flour']],
        ['Cancel', ['Bread']],
    ])('asks when there is a list already: %s', async (answer, names) => {
        page = await open('?recipe=pie', { own: ['Bread'] });
        expect(page.asks()).toBe(true);
        expect(page.names()).toEqual(['Bread']);

        await page.press(answer);

        expect(page.names()).toEqual(names);
        expect(page.asks()).toBe(false);
        await page.addressIs('/shopping-list');
    });

    it('takes nothing in when a recipe fails to load, until it is tried again', async () => {
        recipesApi.getRecipeById.mockRejectedValueOnce(failure(500));
        page = await open('?recipe=pie&recipe=cake');
        expect(page.wrapper.text()).toContain('Unable to load the shared list');
        expect(page.names()).toEqual([]);
        expect(page.address()).toContain('recipe=pie');

        await page.wrapper.findAll('button').find(button => button.text() === 'Try again').trigger('click');
        await flushPromises();

        expect(page.names()).toEqual(['cake flour', 'pie flour']);
        expect(page.wrapper.text()).not.toContain('Unable to load');
    });

    it.each([
        ['?recipe=gone&recipe=pie', ['pie flour'], 'One shared recipe is not available any more'],
        ['?recipe=gone&recipe=gone-too', [], '2 shared recipes are not available any more'],
    ])('leaves out recipes that are gone, and says so: %s', async (query, names, message) => {
        recipesApi.getRecipeById.mockImplementation(async (id) => {
            if (id.startsWith('gone')) {
                throw failure(404);
            }
            return recipeOf(id);
        });

        page = await open(query);

        expect(page.names()).toEqual(names);
        expect(toast.danger).toHaveBeenCalledWith(message);
        await page.addressIs('/shopping-list');
    });

    it('leaves the address and the list alone when the page is left meanwhile', async () => {
        let answer;
        recipesApi.getRecipeById.mockReturnValue(new Promise((resolve) => { answer = resolve; }));
        page = await open('?recipe=pie');
        const replace = vi.spyOn(page.router, 'replace');
        page.wrapper.unmount();

        answer(recipeOf('pie'));
        await flushPromises();

        expect(replace).not.toHaveBeenCalled();
        expect(page.names()).toEqual([]);
        page = await open('');
    });
});
