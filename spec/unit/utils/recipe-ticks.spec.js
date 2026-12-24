import { loadTicks, saveTicks } from '@/utils/recipe-ticks';

describe('recipe ticks', () => {
    beforeEach(() => sessionStorage.clear());

    it('are none for a recipe not started', () => {
        expect(loadTicks('42')).toEqual({ ingredients: [], steps: [] });
    });

    it('are kept for each recipe on its own', () => {
        saveTicks('42', { ingredients: [0, 2], steps: [1] });
        saveTicks('43', { ingredients: [], steps: [0] });

        expect(loadTicks('42')).toEqual({ ingredients: [0, 2], steps: [1] });
        expect(loadTicks('43')).toEqual({ ingredients: [], steps: [0] });
    });

    it('leave nothing stored once all are cleared', () => {
        saveTicks('42', { ingredients: [0], steps: [] });
        saveTicks('42', { ingredients: [], steps: [] });

        expect(sessionStorage).toHaveLength(0);
    });

    it.each(['not json', '7', '{"ingredients":"0","steps":[null,1]}'])('ignore what is not a tick in %s', (stored) => {
        sessionStorage.setItem('voracious-appetite.recipeTicks.42', stored);

        expect(loadTicks('42').ingredients).toEqual([]);
        expect(loadTicks('42').steps.every(Number.isInteger)).toBe(true);
    });
});
