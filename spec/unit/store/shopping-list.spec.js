import { createPinia } from 'pinia';
import { useShoppingListStore } from '@/store/shopping-list';
import { shoppingListStorageKey } from '@/utils/constants';

const ingredient = (name, value = 1, kind = 'cups', notes = '') => ({ name, notes, quantity: { value, kind } });
const recipe = (recipeId, ...ingredients) => ({ recipeId, recipeName: `The ${recipeId}`, ingredients });

describe('shopping list store', () => {
    // As a page load, or another tab, makes it
    const load = () => useShoppingListStore(createPinia());
    const shown = store => store.lines.map(({ name, amount }) => `${name} ${amount}`.trim());

    beforeEach(() => localStorage.clear());

    it('starts with nothing, also when what is saved cannot be read', () => {
        expect(load().lines).toEqual([]);

        ['nonsense', '{"recipes":[]}', '[]'].forEach((saved) => {
            localStorage.setItem(shoppingListStorageKey, saved);
            expect(load().lines).toEqual([]);
        });
    });

    it('adds up the recipes, by name, and remembers', () => {
        const store = load();

        store.addRecipe(recipe('cake', ingredient('Sugar', 2), ingredient('Butter', 0.5)), 1);
        store.addRecipe(recipe('sauce', ingredient('Butter', 1), ingredient('Butter', 2, 'sticks')), 2);

        expect(shown(store)).toEqual(['Butter 1 1/2 cups + 2 sticks', 'Sugar 2 cups']);
        expect(shown(load())).toEqual(shown(store));
        expect(load().recipes.map(({ recipeName, scale }) => [recipeName, scale])).toEqual([['The cake', 1], ['The sauce', 2]]);
    });

    it('keeps a copy, which later changes to the recipe do not reach', () => {
        const store = load();
        const cake = recipe('cake', ingredient('Sugar', 2));
        store.addRecipe(cake, 1);

        cake.ingredients[0].quantity.value = 5;

        expect(shown(store)).toEqual(['Sugar 2 cups']);
    });

    it('replaces a recipe added again', () => {
        const store = load();
        store.addRecipe(recipe('cake', ingredient('Sugar', 2)), 1);
        expect(store.hasRecipe('cake')).toBe(true);

        store.addRecipe(recipe('cake', ingredient('Sugar', 4)), 2);

        expect(shown(store)).toEqual(['Sugar 4 cups']);
        expect(store.recipes).toHaveLength(1);
    });

    it('leaves out water, but not salt, and an amount of 0', () => {
        const store = load();

        store.addRecipe(recipe('soup', ingredient('Water', 4), ingredient('Salt', 0, '')), 1);

        expect(shown(store)).toEqual(['Salt']);
    });

    it('calls a line optional only when every recipe does', () => {
        const store = load();
        const optional = () => store.lines.filter(({ isOptional }) => isOptional).map(({ name }) => name);
        store.addRecipe(recipe('cake', ingredient('Nuts', 1, 'cups', 'diced (optional)'), ingredient('Mint', 1, '', 'optional')), 1);
        expect(optional()).toEqual(['Mint', 'Nuts']);

        store.addRecipe(recipe('bread', ingredient('Nuts')), 1);
        store.addItem('mint');

        expect(optional()).toEqual([]);
    });

    it("adds the user's own items, each once, whatever the case and the space round it", () => {
        const store = load();
        store.addRecipe(recipe('cake', ingredient('Milk')), 1);

        ['  Paper towels ', 'paper TOWELS', 'milk', '   '].forEach(store.addItem);

        expect(shown(store)).toEqual(['Milk 1 cups', 'Paper towels']);
    });

    it('puts ticked lines last, and unticks one that is added again', () => {
        const store = load();
        store.addItem('Apples');
        store.addItem('Bread');
        store.tickLine('apples', true);
        expect(shown(store)).toEqual(['Bread', 'Apples']);
        expect(load().lines.map(({ isTicked }) => isTicked)).toEqual([false, true]);

        store.addRecipe(recipe('pie', ingredient('Apples', 3, '')), 1);
        expect(shown(store)).toEqual(['Apples 3', 'Bread']);

        store.tickLine('bread', true);
        store.tickLine('bread', false);
        store.tickLine('apples', true);
        store.addItem('apples');
        expect(store.lines.some(({ isTicked }) => isTicked)).toBe(false);
    });

    it('removes a line from every recipe, and a recipe with nothing left', () => {
        const store = load();
        store.addRecipe(recipe('cake', ingredient('Sugar'), ingredient('Butter')), 1);
        store.addRecipe(recipe('toffee', ingredient('Sugar')), 1);
        store.addItem('sugar');

        store.removeLine('sugar');

        expect(shown(store)).toEqual(['Butter 1 cups']);
        expect(store.recipes.map(({ recipeId }) => recipeId)).toEqual(['cake']);
    });

    it('removes a recipe with only what it brought, and forgets the ticks of lines that go', () => {
        const store = load();
        store.addRecipe(recipe('cake', ingredient('Sugar', 2), ingredient('Butter')), 1);
        store.addRecipe(recipe('toffee', ingredient('Sugar', 1)), 1);
        store.addItem('Bread');
        store.tickLine('butter', true);

        store.removeRecipe('cake');

        expect(shown(store)).toEqual(['Bread', 'Sugar 1 cups']);
        expect(store.ticked).toEqual([]);
    });

    it.each([
        ['with it', false, ['Bread', 'Milk', 'Sugar 4 cups']],
        ['in its place', true, ['Milk', 'Sugar 4 cups']],
    ])('takes in a shared list, %s', (_, replace, expected) => {
        const store = load();
        store.addRecipe(recipe('cake', ingredient('Sugar', 2)), 1);
        store.addItem('Bread');

        store.addShared({ recipes: [{ recipe: recipe('cake', ingredient('Sugar', 4)), scale: 2 }], items: ['Milk'] }, { replace });

        expect(shown(store)).toEqual(expected);
        expect(store.recipes.map(({ scale }) => scale)).toEqual([2]);
    });

    it('clears it all', () => {
        const store = load();
        store.addRecipe(recipe('cake', ingredient('Sugar')), 1);
        store.addItem('Bread');

        store.clear();

        expect(store.lines).toEqual([]);
        expect(load().recipes).toEqual([]);
    });

    it('keeps what another tab has saved meanwhile', () => {
        const here = load();
        load().addItem('Bread');

        here.addItem('Milk');

        expect(shown(load())).toEqual(['Bread', 'Milk']);
    });

    it('works without storage', () => {
        const store = load();
        const setItem = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('full'); });

        store.addItem('Bread');

        expect(shown(store)).toEqual(['Bread']);
        setItem.mockRestore();
    });
});
