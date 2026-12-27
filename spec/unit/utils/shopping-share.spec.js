import { queryFor, sharedListIn, shoppingText } from '@/utils/shopping-share';

describe('a shared shopping list', () => {
    it('comes back out of its query as it went in', () => {
        const recipes = [{ recipeId: 'a-1', scale: 1 }, { recipeId: 'b-2', scale: 3 }];
        const items = ['Milk', 'Salt: fine'];

        const query = queryFor({ recipes, items });

        expect(query).toEqual({ recipe: ['a-1', 'b-2:3'], item: items });
        expect(sharedListIn(query)).toEqual({ recipes, items });
    });

    // The router gives one value as a string, and one without "=" as null
    it.each([
        [{ recipe: 'a-1:2' }, { recipes: [{ recipeId: 'a-1', scale: 2 }], items: [] }],
        [{ item: 'Milk' }, { recipes: [], items: ['Milk'] }],
        [{ recipe: ['a-1:9', '../validate', 'a/b', '', null], item: [' ', null] }, { recipes: [{ recipeId: 'a-1', scale: 1 }], items: [] }],
        [{}, null],
        [{ recipe: null, item: '', other: 'x' }, null],
    ])('is read from %j', (query, list) => {
        expect(sharedListIn(query)).toEqual(list);
    });

    it('is text with what is still to buy', () => {
        expect(shoppingText([
            { name: 'Butter', amount: '1 cups + 2 sticks', isOptional: false, isTicked: false },
            { name: 'Nuts', amount: '', isOptional: true, isTicked: false },
            { name: 'Milk', amount: '', isOptional: false, isTicked: true },
        ])).toBe('Shopping list\n- Butter: 1 cups + 2 sticks\n- Nuts (optional)');
    });
});
