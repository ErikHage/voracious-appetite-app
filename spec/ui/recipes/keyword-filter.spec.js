import { test } from '../../helpers/ui/ui-test';

test.describe('Keyword filter', () => {
    test.beforeEach(async ({ recipesPage }) => {
        await recipesPage.open();
    });

    test('offers every keyword with its number of recipes, most used first', async ({ recipesPage }) => {
        await recipesPage.checkOffersKeywordsMostUsedFirst();
    });

    test('lists only the recipes that have every keyword chosen', async ({ recipesPage }) => {
        await recipesPage.chooseRecipe('recipe: chosen', 'keywords: several');

        await recipesPage.keywords.chooseThoseOf('recipe: chosen');

        await recipesPage.checkListsOnlyRecipesWithKeywordsOf('recipe: chosen');
    });

    test('needs a recipe to match the search too', async ({ recipesPage }) => {
        await recipesPage.chooseRecipe('recipe: chosen', 'keywords: several');
        await recipesPage.keywords.chooseThoseOf('recipe: chosen');

        await recipesPage.search.searchFor('text: zzz-no-such-recipe');

        await recipesPage.checkSearchFoundNothing();
    });

    test('lists every recipe again once the keywords are removed', async ({ recipesPage }) => {
        await recipesPage.chooseRecipe('recipe: chosen', 'keywords: several');
        await recipesPage.keywords.chooseThoseOf('recipe: chosen');

        await recipesPage.keywords.removeThoseOf('recipe: chosen');

        await recipesPage.checkListsEveryRecipeByName();
    });

    test('keeps the keywords after opening a recipe and coming back', async ({ recipesPage, recipeDetailsPage }) => {
        await recipesPage.chooseRecipe('recipe: chosen', 'keywords: several');
        await recipesPage.keywords.chooseThoseOf('recipe: chosen');
        await recipesPage.openRecipe('recipe: chosen');

        await recipeDetailsPage.nav.goToRecipes();

        await recipesPage.keywords.checkHoldsThoseOf('recipe: chosen');
        await recipesPage.checkListsOnlyRecipesWithKeywordsOf('recipe: chosen');
    });
});
