import { pickSurprise } from '@/utils/surprise-recipe';

const soup = { recipeId: 'soup-id' };
const cake = { recipeId: 'cake-id' };
const bread = { recipeId: 'bread-id' };

describe('pickSurprise', () => {
    beforeEach(() => localStorage.clear());
    afterEach(() => vi.restoreAllMocks());

    it('can pick any recipe, from the first to the last', () => {
        const random = vi.spyOn(Math, 'random');

        random.mockReturnValue(0);
        expect(pickSurprise([soup, cake, bread])).toBe(soup);

        localStorage.clear();
        random.mockReturnValue(0.999);
        expect(pickSurprise([soup, cake, bread])).toBe(bread);
    });

    it('never picks the same recipe twice in a row', () => {
        vi.spyOn(Math, 'random').mockReturnValue(0);

        const picks = [1, 2, 3, 4].map(() => pickSurprise([soup, cake, bread]));

        expect(picks).toEqual([soup, cake, soup, cake]);
    });

    it('picks the only recipe again', () => {
        expect(pickSurprise([soup])).toBe(soup);
        expect(pickSurprise([soup])).toBe(soup);
    });

    it('picks nothing from no recipes', () => {
        expect(pickSurprise([])).toBeUndefined();
    });
});
