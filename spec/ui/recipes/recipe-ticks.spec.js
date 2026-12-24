import { test } from '../../helpers/ui/ui-test';

test.describe('Ticking off a recipe', () => {
    test.beforeEach(async ({ recipesPage, recipeDetailsPage }) => {
        await recipesPage.open();
        await recipesPage.chooseRecipe('recipe: chosen');
        await recipesPage.openRecipe('recipe: chosen');
        await recipeDetailsPage.ingredients.tick('position: 1');
        await recipeDetailsPage.steps.tick('position: 1');
    });

    test('keeps the ticks through a reload', async ({ recipeDetailsPage }) => {
        await recipeDetailsPage.reload();

        await recipeDetailsPage.ingredients.checkTicked('positions: 1');
        await recipeDetailsPage.steps.checkTicked('positions: 1');
    });

    test('keeps the ticks when the recipe is scaled', async ({ recipeDetailsPage }) => {
        await recipeDetailsPage.scale('recipe: chosen', 'by: 2');
        await recipeDetailsPage.checkScaled('recipe: chosen', 'by: 2');

        await recipeDetailsPage.ingredients.checkTicked('positions: 1');
        await recipeDetailsPage.steps.checkTicked('positions: 1');
    });

    test('clears every tick at once', async ({ recipeDetailsPage }) => {
        await recipeDetailsPage.ingredients.clearTicks();

        await recipeDetailsPage.ingredients.checkTicked('positions: none');
        await recipeDetailsPage.steps.checkTicked('positions: none');
    });
});
