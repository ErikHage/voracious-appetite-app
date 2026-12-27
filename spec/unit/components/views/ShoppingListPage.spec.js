import { createPinia } from 'pinia';
import { RouterLinkStub } from '@vue/test-utils';
import { createMemoryHistory, createRouter } from 'vue-router';
import { mountWithPlugins } from '../../../helpers/mount';
import ShoppingListPage from '@/components/views/ShoppingListPage.vue';
import { useShoppingListStore } from '@/store/shopping-list';

const toast = vi.hoisted(() => ({ success: vi.fn(), danger: vi.fn() }));
vi.mock('@feral-auth/vue-components', async importOriginal => ({ ...await importOriginal(), useToast: () => toast }));

const cake = {
    recipeId: 'cake-id',
    recipeName: 'Cake',
    ingredients: [
        { name: 'Sugar', notes: '', quantity: { value: 1.5, kind: 'cups' } },
        { name: 'Nuts', notes: 'optional', quantity: { value: 0, kind: '' } },
    ],
};

function mountPage(fill = () => {}) {
    const pinia = createPinia();
    const store = useShoppingListStore(pinia);
    fill(store);
    const router = createRouter({
        history: createMemoryHistory(),
        routes: [{ path: '/:any(.*)*', component: { render: () => null } }],
    });
    const wrapper = mountWithPlugins(ShoppingListPage, {
        global: { plugins: [pinia, router], stubs: { RouterLink: RouterLinkStub } },
    });

    return {
        wrapper,
        store,
        rows: () => wrapper.findAll('.line-col').map(cell => cell.text().replace(/\s+/g, ' ')),
        button: name => wrapper.findAll('button').find(button => [button.text(), button.attributes('aria-label')].includes(name)),
    };
}

describe('ShoppingListPage', () => {
    beforeEach(() => localStorage.clear());

    it('says when nothing is on it, with nothing to clear', () => {
        const { wrapper, button } = mountPage();

        expect(wrapper.text()).toContain('Nothing on the list yet');
        expect(wrapper.text()).not.toContain('Recipes');
        expect(button('Clear list')).toBeUndefined();
    });

    it('lists each line with its amount, and says which are optional', () => {
        expect(mountPage(store => store.addRecipe(cake, 1)).rows()).toEqual(['Nuts optional', 'Sugar: 1 1/2 cups']);
    });

    it('links each recipe at its scale, and names one that is not 1', () => {
        const { wrapper } = mountPage((store) => {
            store.addRecipe(cake, 2);
            store.addRecipe({ ...cake, recipeId: 'pie-id', recipeName: 'Pie' }, 1);
        });

        expect(wrapper.findAllComponents(RouterLinkStub).map(link => link.props('to'))).toEqual([
            { path: '/recipes/cake-id', query: { scale: '2' } },
            { path: '/recipes/pie-id', query: {} },
        ]);
        expect(wrapper.text().match(/\d×/g)).toEqual(['2×']);
    });

    it('adds what is typed, and empties the field', async () => {
        const { wrapper, rows, button } = mountPage();
        const field = wrapper.find('#new-item');
        expect(button('Add').attributes('disabled')).toBeDefined();

        await field.setValue('Bread');
        wrapper.findComponent({ name: 'FrForm' }).vm.$emit('submit', true);
        await wrapper.vm.$nextTick();

        expect(rows()).toEqual(['Bread']);
        expect(field.element.value).toBe('');
    });

    it('ticks a line, by the box its text names', async () => {
        const { wrapper, store } = mountPage(store => store.addItem('Paper towels'));
        const box = wrapper.find('input[type="checkbox"]');
        expect(wrapper.find('.line-col label').attributes('for')).toBe(box.attributes('id'));

        await box.setValue(true);

        expect(store.ticked).toEqual(['paper towels']);
    });

    it('removes a line, and a recipe', async () => {
        const { store, rows, button } = mountPage(store => store.addRecipe(cake, 1));

        await button('Remove Nuts').trigger('click');
        expect(rows()).toEqual(['Sugar: 1 1/2 cups']);

        await button('Remove Cake').trigger('click');
        expect(store.recipes).toEqual([]);
    });

    describe('sharing', () => {
        const fill = (store) => {
            store.addRecipe(cake, 2);
            store.addItem('Milk & honey');
            store.tickLine('sugar', true);
        };
        let writeText;

        beforeEach(() => {
            vi.clearAllMocks();
            writeText = vi.fn().mockResolvedValue();
            Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
        });

        it('copies a link with the recipes, their scales and the own items', async () => {
            await mountPage(fill).button('Share').trigger('click');

            await vi.waitFor(() => expect(toast.success).toHaveBeenCalledWith('Link copied'));
            const url = new URL(writeText.mock.calls[0][0]);
            expect(url.origin + url.pathname).toBe(`${window.location.origin}/shopping-list`);
            expect([...url.searchParams]).toEqual([['recipe', 'cake-id:2'], ['item', 'Milk & honey']]);
        });

        it('copies what is still to buy as text, if there is any', async () => {
            const { store, button, wrapper } = mountPage(fill);

            await button('Copy as text').trigger('click');
            await vi.waitFor(() => expect(toast.success).toHaveBeenCalledWith('List copied'));
            expect(writeText).toHaveBeenCalledWith('Shopping list\n- Milk & honey\n- Nuts (optional)');

            store.lines.forEach(({ key }) => store.tickLine(key, true));
            await wrapper.vm.$nextTick();
            expect(button('Copy as text').attributes('disabled')).toBeDefined();
        });
    });

    it('clears only once that is confirmed', async () => {
        const { wrapper, store, button } = mountPage(store => store.addItem('Bread'));

        await button('Clear list').trigger('click');
        expect(store.items).toEqual(['Bread']);
        wrapper.findComponent({ name: 'FrConfirmationDialog' }).vm.$emit('confirm');

        expect(store.items).toEqual([]);
        wrapper.unmount();
    });
});
