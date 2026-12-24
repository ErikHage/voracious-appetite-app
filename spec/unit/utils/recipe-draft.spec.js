import {
    draftFromRecipe,
    emptyDraft,
    fieldIdFor,
    fileNameFor,
    parseRecipeJson,
    recipeFromDraft,
    recipeToJson,
} from '@/utils/recipe-draft';

// A recipe file as STANDARDS.md lays it out
const fries = {
    recipeId: '3f2b8c1e-9d4a-4b6e-8f1a-2c3d4e5f6a7b',
    recipeName: 'Crispy Oven Fries',
    prep: { kind: 'minutes', value: 10 },
    cook: { kind: 'hours', value: 0.5 },
    yield: { kind: 'servings', value: 4 },
    ingredients: [
        { name: 'Russet Potatoes', quantity: { kind: 'pounds', value: 2 }, notes: 'cut into wedges' },
        { name: 'Salt', quantity: { kind: '', value: 0 }, notes: 'to taste' },
    ],
    steps: [
        { id: 1, text: 'Heat the oven to 425°F.' },
        { id: 2, text: 'Bake for 25-30 minutes.' },
    ],
    keywords: ['potato', 'oven'],
    nutrition: {
        servingSize: { type: 'cup', value: 0.75 },
        calories: 225,
        fats: 9.4,
        carbohydrates: 32.6,
        sugars: 0,
        protein: 2.7,
    },
};

describe('recipe-draft', () => {
    describe('emptyDraft', () => {
        it('starts a recipe with a new lowercase v4 id, one empty ingredient and one empty step', () => {
            const draft = emptyDraft();

            expect(draft.recipeId).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
            expect(draft.ingredients).toEqual([{ name: '', value: '', kind: '', notes: '' }]);
            expect(draft.steps).toEqual([{ text: '' }]);
            expect(draft.prep.kind).toBe('minutes');
            expect(draft.fileName).toBe('');
        });

        it('gives each new recipe its own id', () => {
            expect(emptyDraft().recipeId).not.toBe(emptyDraft().recipeId);
        });
    });

    describe('draftFromRecipe and recipeFromDraft', () => {
        it('give back the same recipe file, in the same key order', () => {
            const recipe = recipeFromDraft(draftFromRecipe(fries));

            expect(recipe).toEqual(fries);
            expect(recipeToJson(recipe)).toBe(JSON.stringify(fries, null, 2));
        });

        it.each([{ name: 'Grandma' }, { name: 'Good Eats', url: 'https://example.com/fries' }])('keep the source %j, after the name', (source) => {
            const { recipeId, recipeName, ...rest } = fries;
            const sourced = { recipeId, recipeName, source, ...rest };

            expect(recipeToJson(recipeFromDraft(draftFromRecipe(sourced)))).toBe(JSON.stringify(sourced, null, 2));
        });

        it('leave out a blank source, but keep a link with no name to be reported', () => {
            const draft = draftFromRecipe(fries);

            expect(recipeFromDraft({ ...draft, source: { name: ' ', url: '' } })).not.toHaveProperty('source');
            expect(recipeFromDraft({ ...draft, source: { name: '', url: 'https://example.com' } }).source)
                .toEqual({ name: '', url: 'https://example.com' });
        });

        it('turn numbers written as text into numbers', () => {
            const old = {
                ...fries,
                yield: { kind: 'servings', value: '4' },
                ingredients: [{ name: 'Salt', quantity: { kind: 'teaspoons', value: '0.5' }, notes: '' }],
            };

            const recipe = recipeFromDraft(draftFromRecipe(old));

            expect(recipe.yield.value).toBe(4);
            expect(recipe.ingredients[0].quantity.value).toBe(0.5);
        });

        it('number the steps from 1 by their order', () => {
            const old = { ...fries, steps: [{ id: 0, text: 'Mix.' }, { id: 4, text: 'Bake.' }] };

            expect(recipeFromDraft(draftFromRecipe(old)).steps)
                .toEqual([{ id: 1, text: 'Mix.' }, { id: 2, text: 'Bake.' }]);
        });

        it('leave text as written, for recipes-service to report', () => {
            const old = { ...fries, steps: [{ id: 1, text: 'Bake at 350 F' }] };

            expect(recipeFromDraft(draftFromRecipe(old)).steps[0].text).toBe('Bake at 350 F');
        });

        it('write a blank or unreadable number as null', () => {
            const old = {
                ...fries,
                ingredients: [{ name: 'Herbs', quantity: { kind: '', value: '' }, notes: '' }],
                nutrition: { ...fries.nutrition, calories: 'lots' },
            };

            const recipe = recipeFromDraft(draftFromRecipe(old));

            expect(recipe.ingredients[0].quantity.value).toBeNull();
            expect(recipe.nutrition.calories).toBeNull();
        });

        it('fill in what a recipe leaves out', () => {
            const recipe = recipeFromDraft(draftFromRecipe({ recipeName: 'Toast' }));

            expect(recipe).toEqual({
                recipeId: '',
                recipeName: 'Toast',
                prep: { kind: 'minutes', value: null },
                cook: { kind: 'minutes', value: null },
                yield: { kind: '', value: null },
                ingredients: [],
                steps: [],
                keywords: [],
                nutrition: {
                    servingSize: { type: '', value: null },
                    calories: null, fats: null, carbohydrates: null, sugars: null, protein: null,
                },
            });
        });

        it('use minutes for a time kind the form does not offer', () => {
            const old = { ...fries, prep: { kind: 'Minutes', value: 5 } };

            expect(recipeFromDraft(draftFromRecipe(old)).prep).toEqual({ kind: 'minutes', value: 5 });
        });
    });

    describe('recipeFromDraft', () => {
        it('splits the keywords on commas, trimmed, and drops empty ones', () => {
            const draft = { ...draftFromRecipe(fries), keywords: ' sweet potato, oven ,, dessert ' };

            expect(recipeFromDraft(draft).keywords).toEqual(['sweet potato', 'oven', 'dessert']);
        });

        it('reads numbers typed into the fields as text', () => {
            const draft = { ...draftFromRecipe(fries), calories: '180', prep: { kind: 'minutes', value: '15' } };
            const recipe = recipeFromDraft(draft);

            expect(recipe.nutrition.calories).toBe(180);
            expect(recipe.prep.value).toBe(15);
        });
    });

    describe('parseRecipeJson', () => {
        it('reads a recipe object', () => {
            expect(parseRecipeJson(JSON.stringify(fries))).toEqual(fries);
        });

        it.each([
            ['not JSON', '{ nope', 'This is not JSON. Paste or load a recipe file.'],
            ['a list', '[]', 'This JSON is not one recipe. A recipe file holds one object.'],
            ['a string', '"fries"', 'This JSON is not one recipe. A recipe file holds one object.'],
            ['null', 'null', 'This JSON is not one recipe. A recipe file holds one object.'],
        ])('says what is wrong with %s', (_, text, message) => {
            expect(() => parseRecipeJson(text)).toThrow(message);
        });
    });

    describe('fileNameFor', () => {
        it.each([
            ['Crispy Oven Fries', 'crispy-oven-fries.json'],
            ['  Mac & Cheese  ', 'mac-cheese.json'],
            ['Jell-O Shots!', 'jell-o-shots.json'],
            ['', ''],
            ['!!', ''],
        ])('names %j %j', (recipeName, fileName) => {
            expect(fileNameFor(recipeName)).toBe(fileName);
        });
    });

    describe('fieldIdFor', () => {
        it.each([
            ['recipeId', 'recipe-id'],
            ['recipeName', 'recipe-name'],
            ['prep', 'prep-value'],
            ['cook.kind', 'cook-kind'],
            ['yield.value', 'yield-value'],
            ['ingredients[2]', 'ingredient-2-name'],
            ['ingredients[2].name', 'ingredient-2-name'],
            ['ingredients[2].notes', 'ingredient-2-notes'],
            ['ingredients[2].quantity', 'ingredient-2-value'],
            ['ingredients[2].quantity.kind', 'ingredient-2-kind'],
            ['ingredients[2].quantity.value', 'ingredient-2-value'],
            ['steps[1]', 'step-1-text'],
            ['steps[1].id', 'step-1-text'],
            ['steps[1].text', 'step-1-text'],
            ['keywords', 'keywords'],
            ['keywords[3]', 'keywords'],
            ['nutrition.servingSize', 'serving-size-value'],
            ['nutrition.servingSize.type', 'serving-size-type'],
            ['nutrition.calories', 'nutrition-calories'],
        ])('finds the field for %s', (path, id) => {
            expect(fieldIdFor(path)).toBe(id);
        });

        it.each(['', 'ingredients', 'steps', 'nutrition', 'author', 'nutrition.fiber'])(
            'finds no field for %j',
            (path) => {
                expect(fieldIdFor(path)).toBeUndefined();
            });
    });
});
