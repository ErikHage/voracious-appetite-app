import { test } from '../../helpers/ui/ui-test';

test.describe('Favourites and recently viewed', () => {
    test.beforeEach(async ({ recipesPage }) => {
        await recipesPage.open();
        await recipesPage.chooseRecipe('recipe: first');
        await recipesPage.chooseRecipe('recipe: second');
    });

    test('lists a favourite, until it is removed', async ({ dashboardPage, recipesPage, recipeDetailsPage }) => {
        await recipesPage.openRecipe('recipe: second');
        await recipeDetailsPage.addToFavourites();

        await recipeDetailsPage.nav.goToRecipes();
        await recipesPage.showFavouritesOnly();
        await recipesPage.checkListsOnlyFavourite('recipe: second');
        await dashboardPage.open();
        await dashboardPage.checkLists('list: Favourites', 'recipes: second');

        await dashboardPage.openRecipe('list: Favourites', 'recipe: second');
        await recipeDetailsPage.checkShows('recipe: second');
        await recipeDetailsPage.removeFromFavourites();
        await recipeDetailsPage.nav.goToRecipes();
        await recipesPage.checkHasNoFavourites();
    });

    test('lists the recipes viewed, the latest first', async ({ dashboardPage, recipesPage, recipeDetailsPage }) => {
        await recipesPage.openRecipe('recipe: first');
        await recipeDetailsPage.checkShows('recipe: first');
        await recipeDetailsPage.nav.goToRecipes();
        await recipesPage.openRecipe('recipe: second');
        await recipeDetailsPage.checkShows('recipe: second');

        await dashboardPage.open();

        await dashboardPage.checkLists('list: Recently viewed', 'recipes: second, first');
        await dashboardPage.checkHasNo('list: Favourites');
    });
});
