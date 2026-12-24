import { test } from '../../helpers/ui/ui-test';

test.describe('Cook mode', () => {
    test.beforeEach(async ({ recipesPage, recipeDetailsPage }) => {
        await recipesPage.open();
        await recipesPage.chooseRecipe('recipe: chosen');
        await recipesPage.openRecipe('recipe: chosen');
        await recipeDetailsPage.cookMode.open();
    });

    test('goes through the steps one at a time', async ({ recipeDetailsPage }) => {
        await recipeDetailsPage.cookMode.checkShowsStep('position: 1');

        await recipeDetailsPage.cookMode.goToNextStep('with: button');

        await recipeDetailsPage.cookMode.checkShowsStep('position: 2');
    });

    test('goes to the next step with the arrow key', async ({ recipeDetailsPage }) => {
        await recipeDetailsPage.cookMode.goToNextStep('with: arrow key');

        await recipeDetailsPage.cookMode.checkShowsStep('position: 2');
    });

    test('shows the steps at the scale chosen', async ({ recipeDetailsPage }) => {
        await recipeDetailsPage.cookMode.close();
        await recipeDetailsPage.scale('recipe: chosen', 'by: 2');
        await recipeDetailsPage.checkScaled('recipe: chosen', 'by: 2');

        await recipeDetailsPage.cookMode.open();

        await recipeDetailsPage.cookMode.checkShowsEveryStepScaled('recipe: chosen');
    });

    test('ticks off the steps done, and carries on from there', async ({ recipeDetailsPage }) => {
        await recipeDetailsPage.cookMode.goToNextStep('with: button');
        await recipeDetailsPage.cookMode.close();
        await recipeDetailsPage.steps.checkTicked('positions: 1');

        await recipeDetailsPage.cookMode.open();

        await recipeDetailsPage.cookMode.checkShowsStep('position: 2');
    });
});
