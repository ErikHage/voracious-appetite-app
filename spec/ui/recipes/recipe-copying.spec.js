import { test } from '../../helpers/ui/ui-test';

test.describe('Copying a recipe as text', () => {
    test.beforeEach(async ({ recipesPage, recipeDetailsPage }) => {
        await recipesPage.open();
        await recipesPage.chooseRecipe('recipe: chosen');
        await recipesPage.openRecipe('recipe: chosen');
        await recipeDetailsPage.checkShows('recipe: chosen');
    });

    test('copies the recipe, and says so', async ({ recipeDetailsPage }) => {
        await recipeDetailsPage.copiedText.copy();

        await recipeDetailsPage.copiedText.checkHolds('recipe: chosen', 'nutrition: left out');
    });

    test('copies the nutrition when it is chosen for printing', async ({ recipeDetailsPage }) => {
        await recipeDetailsPage.nutrition.includeWhenPrinting();

        await recipeDetailsPage.copiedText.copy();

        await recipeDetailsPage.copiedText.checkHolds('recipe: chosen', 'nutrition: included');
    });

    test('copies the recipe at the scale shown', async ({ recipeDetailsPage }) => {
        await recipeDetailsPage.scale('recipe: chosen', 'by: 2');
        await recipeDetailsPage.checkScaled('recipe: chosen', 'by: 2');

        await recipeDetailsPage.copiedText.copy();

        await recipeDetailsPage.copiedText.checkHoldsScaled('recipe: chosen', 'at: 2');
    });
});
