import { test } from '../../helpers/ui/ui-test';

test.describe('Sharing a link to a recipe', () => {
    test.beforeEach(async ({ recipesPage, recipeDetailsPage }) => {
        await recipesPage.open();
        await recipesPage.chooseRecipe('recipe: chosen');
        await recipesPage.openRecipe('recipe: chosen');
        await recipeDetailsPage.scale('recipe: chosen', 'by: 2');
        await recipeDetailsPage.checkScaled('recipe: chosen', 'by: 2');
    });

    test('copies a link that opens the recipe at the scale shown', async ({ recipesPage, recipeDetailsPage }) => {
        await recipeDetailsPage.sharedLink.copy();
        await recipesPage.open();

        await recipeDetailsPage.sharedLink.open();

        await recipeDetailsPage.checkScaled('recipe: chosen', 'by: 2');
        await recipeDetailsPage.steps.checkScaled('recipe: chosen');
    });

    test('keeps the scale through a reload', async ({ recipeDetailsPage }) => {
        await recipeDetailsPage.reload();

        await recipeDetailsPage.checkScaled('recipe: chosen', 'by: 2');
    });

    test('goes back to the list, not through the scales', async ({ recipesPage, recipeDetailsPage }) => {
        await recipeDetailsPage.goBack();

        await recipesPage.checkIsShown();
    });
});
