import { recipeText } from '@/utils/recipe-text';

const recipe = {
    recipeName: 'Beef Stew',
    keywords: ['winter'],
    prep: { value: 20, kind: 'minutes' },
    cook: { value: 2, kind: 'hours' },
    yield: { value: 6, kind: 'servings' },
    nutrition: { calories: 450 },
    ingredients: [
        { name: 'Beef', quantity: { value: 2, kind: 'pounds' }, notes: 'diced' },
        { name: 'Onions', quantity: { value: 3, kind: '' }, notes: '' },
    ],
    steps: [{ text: 'Brown the beef.' }, { text: 'Simmer.' }],
};

describe('recipeText', () => {
    it('gives no 0 for an ingredient with no amount set', () => {
        const ingredients = [
            { name: 'Salt', quantity: { value: 0, kind: '' }, notes: 'to taste' },
            { name: 'Fresh Herbs', quantity: { value: 0, kind: 'garnish' }, notes: '' },
        ];

        expect(recipeText({ ...recipe, ingredients })).toContain('Ingredients\n- Salt, to taste\n- garnish Fresh Herbs\n');
    });

    it('gives what the printed sheet does, and nothing more', () => {
        expect(recipeText(recipe)).toBe(`Beef Stew
Prep: 20 minutes
Cook: 2 hours
Yield: 6 servings

Ingredients
- 2 lb Beef, diced
- 3 Onions

Steps
1. Brown the beef.
2. Simmer.`);
    });

    it('names the scale when it is not 1', () => {
        expect(recipeText(recipe, { scale: 2 })).toContain('Yield: 6 servings\nScale: 2×\n');
    });

    it('ends with the nutrition when asked for it, then the source', () => {
        const sourced = { ...recipe, source: { name: 'Good Eats', url: 'https://example.com/stew' } };

        expect(recipeText(sourced, { withNutrition: true }).split('\n\n').at(-1))
            .toBe('Nutrition per serving: 450 calories\nSource: Good Eats, https://example.com/stew');
        expect(recipeText(sourced).split('\n\n').at(-1)).toBe('Source: Good Eats, https://example.com/stew');
    });

    it('leaves out a time the recipe does not give', () => {
        expect(recipeText({ ...recipe, prep: undefined })).toMatch(/^Beef Stew\nCook: 2 hours\n/);
    });
});
