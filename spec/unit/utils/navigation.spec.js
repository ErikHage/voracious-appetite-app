import { activeViewFor, crumbsFor, sections } from '@/utils/navigation';

describe('navigation', () => {
    it('links each page, in one section with no heading, each named by its route', () => {
        expect(sections).toHaveLength(1);
        expect(sections[0].label).toBeUndefined();
        expect(sections[0].items.map(item => [item.title, item.to, item.value])).toEqual([
            ['Home', '/', 'dashboard'],
            ['Recipes', '/recipes', 'recipes-list'],
            ['What can I make?', '/what-can-i-make', 'what-can-i-make'],
            ['Shopping list', '/shopping-list', 'shopping-list'],
            ['Recipe editor', '/recipe-editor', 'recipe-editor'],
        ]);
    });

    it.each([
        ['/', 'dashboard'],
        ['/recipes', 'recipes-list'],
        ['/recipes/beef-stew', 'recipes-list'],
        ['/what-can-i-make', 'what-can-i-make'],
        ['/shopping-list', 'shopping-list'],
        ['/recipe-editor', 'recipe-editor'],
        ['/recipesx', ''],
        ['/unknown', ''],
    ])('marks %s as the link %j', (path, value) => {
        expect(activeViewFor(path)).toBe(value);
    });

    describe('crumbsFor', () => {
        const stew = { recipeId: 'beef-stew', recipeName: 'Beef Stew' };
        const recipes = { title: 'Recipes', to: '/recipes' };

        it.each([
            ['/', [{ title: 'Home' }]],
            ['/recipes', [{ title: 'Recipes' }]],
            ['/recipe-editor', [{ title: 'Recipe editor' }]],
        ])("names %s's page alone, not as a link", (path, crumbs) => {
            expect(crumbsFor(path, stew)).toEqual(crumbs);
        });

        it("leads from Recipes, as a link, to the recipe on its page", () => {
            expect(crumbsFor('/recipes/beef-stew', stew)).toEqual([recipes, { title: 'Beef Stew' }]);
        });

        it("stops at Recipes until the page's recipe has loaded, or when it can't be", () => {
            expect(crumbsFor('/recipes/beef-stew', null)).toEqual([recipes]);
        });

        it("stops at Recipes when the last recipe loaded is another page's", () => {
            expect(crumbsFor('/recipes/lentil-soup', stew)).toEqual([recipes]);
        });

        it('has none for a path under no link', () => {
            expect(crumbsFor('/unknown', stew)).toEqual([]);
        });
    });
});
