import { countIngredients, rankRecipes } from '@/utils/what-can-i-make';

const recipe = (recipeName, ...ingredientNames) => ({ recipeName, ingredientNames });

describe('countIngredients', () => {
    it('counts the recipes that use each, most used first, leaving out what every kitchen has', () => {
        const recipes = [
            recipe('Toast', 'Bread', 'Butter', 'Salt', 'Black Pepper'),
            recipe('Bread', 'All-Purpose Flour', 'Water', 'Kosher Salt', 'Butter'),
        ];

        expect(countIngredients(recipes)).toEqual([
            { value: 'Butter', count: 2 },
            { value: 'All-Purpose Flour', count: 1 },
            { value: 'Bread', count: 1 },
        ]);
    });

    it('keeps other peppers and salts to pick', () => {
        const names = ['Bell Peppers', 'Cayenne Pepper', 'Salted Butter', 'Seasoned Salt', 'White Pepper'];

        expect(countIngredients([recipe('Odd', ...names)]).map(({ value }) => value)).toEqual(names);
    });

    it('has none from a service that does not send the names', () => {
        expect(countIngredients([{ recipeName: 'Toast' }])).toEqual([]);
    });
});

describe('rankRecipes', () => {
    const ranked = (recipes, picks) => rankRecipes(recipes, picks)
        .map(({ recipe: { recipeName }, uses, needs }) => [recipeName, uses, needs]);

    it('puts the recipes that use the most first, then those that need the fewest others, then by name', () => {
        const recipes = [
            recipe('Omelette', 'Eggs', 'Cheese'),
            recipe('Cake', 'Eggs', 'Butter', 'Sugar', 'Milk'),
            recipe('Boiled Eggs', 'Eggs'),
            recipe('Custard', 'Eggs', 'Milk'),
            recipe('Shortbread', 'Butter', 'Eggs', 'Sugar'),
        ];

        expect(ranked(recipes, ['Eggs', 'Butter'])).toEqual([
            ['Shortbread', 2, 1],
            ['Cake', 2, 2],
            ['Boiled Eggs', 1, 0],
            ['Custard', 1, 1],
            ['Omelette', 1, 1],
        ]);
    });

    it('never counts salt, black pepper or water as missing', () => {
        const eggs = recipe('Eggs', 'Eggs', 'Salt', 'Kosher Salt', 'Fine Sea Salt', 'Coarse Salt', 'Black Pepper', 'Water');

        expect(ranked([eggs], ['Eggs'])).toEqual([['Eggs', 1, 0]]);
    });

    it('counts an optional ingredient when it is picked, but never as missing', () => {
        const brownies = { ...recipe('Brownies', 'Cocoa', 'Eggs', 'Walnuts'), optionalIngredientNames: ['Walnuts'] };

        expect(ranked([brownies], ['Cocoa', 'Eggs'])).toEqual([['Brownies', 2, 0]]);
        expect(ranked([brownies], ['Walnuts'])).toEqual([['Brownies', 1, 2]]);
        expect(ranked([brownies], ['Cocoa', 'Eggs', 'Walnuts'])).toEqual([['Brownies', 3, 0]]);
    });

    it('matches names exactly', () => {
        const recipes = [recipe('Satay', 'Peanut Butter'), recipe('Toast', 'Butter'), recipe('Puffs', 'Unsalted Butter')];

        expect(ranked(recipes, ['Butter'])).toEqual([['Toast', 1, 0]]);
    });

    it('leaves out the recipes that use none', () => {
        expect(ranked([recipe('Toast', 'Bread'), { recipeName: 'Old' }], ['Eggs'])).toEqual([]);
        expect(ranked([recipe('Toast', 'Bread')], [])).toEqual([]);
    });
});
