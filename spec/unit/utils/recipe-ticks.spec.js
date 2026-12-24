import { listsOf, loadTicks, saveTicks } from '@/utils/recipe-ticks';

const recipe = {
    ingredients: [{ name: 'Flour', quantity: { value: 2, kind: 'cups' } }],
    steps: [{ id: 1, text: 'Mix.' }],
};
const lists = listsOf(recipe);

describe('recipe ticks', () => {
    beforeEach(() => sessionStorage.clear());

    it('are none for a recipe not started', () => {
        expect(loadTicks('42', lists)).toEqual({ ingredients: [], steps: [] });
    });

    it('are kept for each recipe on its own', () => {
        saveTicks('42', lists, { ingredients: [0, 2], steps: [1] });
        saveTicks('43', lists, { ingredients: [], steps: [0] });

        expect(loadTicks('42', lists)).toEqual({ ingredients: [0, 2], steps: [1] });
        expect(loadTicks('43', lists)).toEqual({ ingredients: [], steps: [0] });
    });

    it('leave nothing stored once all are cleared', () => {
        saveTicks('42', lists, { ingredients: [0], steps: [] });
        saveTicks('42', lists, { ingredients: [], steps: [] });

        expect(sessionStorage).toHaveLength(0);
    });

    it('are kept when only an amount changed', () => {
        saveTicks('42', lists, { ingredients: [0], steps: [0] });
        const ingredients = [{ name: 'Flour', quantity: { value: 3, kind: 'cups' } }];

        expect(loadTicks('42', listsOf({ ...recipe, ingredients }))).toEqual({ ingredients: [0], steps: [0] });
    });

    it.each([
        ['an ingredient', { ingredients: [{ name: 'Sugar' }] }],
        ['a step', { steps: [{ id: 1, text: 'Whisk.' }] }],
    ])('are dropped when %s changed', (_, edit) => {
        saveTicks('42', lists, { ingredients: [0], steps: [0] });

        expect(loadTicks('42', listsOf({ ...recipe, ...edit }))).toEqual({ ingredients: [], steps: [] });
    });

    it.each([
        'not json',
        '7',
        '{"ingredients":[0],"steps":[1]}',
        JSON.stringify({ lists, ingredients: '0', steps: [null, 1] }),
    ])('ignore what is not a tick in %s', (stored) => {
        sessionStorage.setItem('voracious-appetite.recipeTicks.42', stored);

        expect(loadTicks('42', lists).ingredients).toEqual([]);
        expect(loadTicks('42', lists).steps.every(Number.isInteger)).toBe(true);
    });
});
