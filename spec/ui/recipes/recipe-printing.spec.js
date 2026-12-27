import { test } from '../../helpers/ui/ui-test';

test.describe('Printing a recipe', () => {
    test.beforeEach(async ({ recipesPage, recipeDetailsPage }) => {
        await recipesPage.open();
        await recipesPage.chooseRecipe('recipe: chosen');
        await recipesPage.openRecipe('recipe: chosen');
        await recipeDetailsPage.checkShows('recipe: chosen');
    });

    test('prints the recipe alone, without the app around it', async ({ recipeDetailsPage }) => {
        await recipeDetailsPage.sheet.print();

        await recipeDetailsPage.sheet.checkPrints('recipe: chosen');
        await recipeDetailsPage.sheet.checkNutrition('expect: left out');
    });

    test('prints the nutrition once chosen, and remembers the choice', async ({ recipeDetailsPage }) => {
        await recipeDetailsPage.nutrition.includeWhenPrinting();
        await recipeDetailsPage.reload();
        await recipeDetailsPage.checkShows('recipe: chosen');

        await recipeDetailsPage.sheet.print();

        await recipeDetailsPage.sheet.checkNutrition('expect: included');
    });

    test('prints the recipe at the scale shown', async ({ recipeDetailsPage }) => {
        await recipeDetailsPage.scale('recipe: chosen', 'by: 2');
        await recipeDetailsPage.checkScaled('recipe: chosen', 'by: 2');

        await recipeDetailsPage.sheet.print();

        await recipeDetailsPage.sheet.checkPrintsScaled('recipe: chosen', 'at: 2');
    });
});
