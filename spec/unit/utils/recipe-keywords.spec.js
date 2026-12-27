import { countKeywords, hasEveryKeyword } from '@/utils/recipe-keywords';

describe('countKeywords', () => {
    it('counts the recipes that have each keyword, most used first, then by name', () => {
        const recipes = [
            { keywords: ['vegan', 'soup'] },
            { keywords: ['dessert', 'apple', 'vegan'] },
            { keywords: ['dessert', 'vegan'] },
        ];

        expect(countKeywords(recipes)).toEqual([
            { keyword: 'vegan', count: 3 },
            { keyword: 'dessert', count: 2 },
            { keyword: 'apple', count: 1 },
            { keyword: 'soup', count: 1 },
        ]);
    });

    it('counts a recipe once when it repeats a keyword', () => {
        expect(countKeywords([{ keywords: ['pie', 'pie'] }])).toEqual([{ keyword: 'pie', count: 1 }]);
    });

    it('takes a recipe with no keywords, or from a service that does not send them', () => {
        expect(countKeywords([{ keywords: [] }, {}])).toEqual([]);
    });
});

describe('hasEveryKeyword', () => {
    const recipe = { keywords: ['dessert', 'apple'] };

    it('needs every keyword', () => {
        expect(hasEveryKeyword(recipe, ['apple', 'dessert'])).toBe(true);
        expect(hasEveryKeyword(recipe, ['apple', 'soup'])).toBe(false);
    });

    it('needs the whole keyword', () => {
        expect(hasEveryKeyword({ keywords: ['pound cake'] }, ['cake'])).toBe(false);
    });

    it('takes every recipe when no keyword is asked for', () => {
        expect(hasEveryKeyword(recipe, [])).toBe(true);
        expect(hasEveryKeyword({}, [])).toBe(true);
    });

    it('leaves out a recipe that has none', () => {
        expect(hasEveryKeyword({}, ['apple'])).toBe(false);
    });
});
