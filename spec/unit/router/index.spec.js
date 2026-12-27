import router from '@/router';
import DashboardPage from '@/components/views/DashboardPage.vue';
import RecipesPage from '@/components/views/RecipesPage.vue';
import RecipeDetailsPage from '@/components/views/RecipeDetailsPage.vue';
import RecipeEditorPage from '@/components/views/RecipeEditorPage.vue';
import ShoppingListPage from '@/components/views/ShoppingListPage.vue';
import WhatCanIMakePage from '@/components/views/WhatCanIMakePage.vue';

describe('router', () => {
    it('serves the app under /apps/voracious-appetite/', () => {
        expect(router.resolve('/recipes').href).toBe('/apps/voracious-appetite/recipes');
    });

    it.each([
        ['/', 'dashboard', DashboardPage],
        ['/recipes', 'recipes-list', RecipesPage],
        ['/recipes/42', 'recipe-details', RecipeDetailsPage],
        ['/what-can-i-make', 'what-can-i-make', WhatCanIMakePage],
        ['/shopping-list', 'shopping-list', ShoppingListPage],
        ['/recipe-editor', 'recipe-editor', RecipeEditorPage],
    ])('resolves %s to the %s route', (path, name, component) => {
        const route = router.resolve(path);

        expect(route.name).toBe(name);
        expect(route.matched[0].components.default).toBe(component);
    });

    it('passes the recipe id as a route param', () => {
        expect(router.resolve('/recipes/42').params).toEqual({ recipeId: '42' });
    });
});
