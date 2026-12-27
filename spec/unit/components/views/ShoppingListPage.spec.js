import { createPinia } from 'pinia';
import { RouterLinkStub } from '@vue/test-utils';
import { mountWithPlugins } from '../../../helpers/mount';
import ShoppingListPage from '@/components/views/ShoppingListPage.vue';
import { useShoppingListStore } from '@/store/shopping-list';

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
    const wrapper = mountWithPlugins(ShoppingListPage, {
        global: { plugins: [pinia], stubs: { RouterLink: RouterLinkStub } },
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

    it('clears only once that is confirmed', async () => {
        const { wrapper, store, button } = mountPage(store => store.addItem('Bread'));

        await button('Clear list').trigger('click');
        expect(store.items).toEqual(['Bread']);
        wrapper.findComponent({ name: 'FrConfirmationDialog' }).vm.$emit('confirm');

        expect(store.items).toEqual([]);
        wrapper.unmount();
    });
});
