import { test } from '../../helpers/ui/ui-test';

test.describe('Dashboard', () => {
    test('opens the recipe list from its Recipes button', async ({ dashboardPage, recipesPage }) => {
        await dashboardPage.open();

        await dashboardPage.goToRecipes();

        await recipesPage.checkIsShown();
    });

    test('opens a recipe from its Surprise me button', async ({ dashboardPage, recipeDetailsPage }) => {
        await dashboardPage.open();

        await dashboardPage.surpriseMe('recipe: surprise');

        await recipeDetailsPage.checkShows('recipe: surprise');
    });
});
