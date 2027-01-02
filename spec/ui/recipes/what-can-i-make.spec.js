import { test } from '../../helpers/ui/ui-test';

test.describe('What can I make?', () => {
    test('offers the ingredients, but not those every kitchen has', async ({ whatCanIMakePage }) => {
        await whatCanIMakePage.open();

        await whatCanIMakePage.checkOffersIngredientsMostUsedFirst();
    });

    test('ranks the recipes by what they use, then by what they need', async ({ whatCanIMakePage }) => {
        await whatCanIMakePage.open();

        await whatCanIMakePage.pickMostUsed('ingredients: picked', 'count: 3');

        await whatCanIMakePage.checkRanksRecipesFor('ingredients: picked');
    });

    test('does not count an optional ingredient as missing', async ({ whatCanIMakePage }) => {
        await whatCanIMakePage.open();

        await whatCanIMakePage.pickAllButOptional('ingredients: needed');

        await whatCanIMakePage.checkRanksRecipesFor('ingredients: needed');
    });

    test('keeps the ingredients after opening a recipe and coming back', async ({ whatCanIMakePage, recipeDetailsPage }) => {
        await whatCanIMakePage.open('screen: phone');
        await whatCanIMakePage.pickMostUsed('ingredients: picked', 'count: 2');
        await whatCanIMakePage.openBest('recipe: best');
        await recipeDetailsPage.checkShows('recipe: best');

        await recipeDetailsPage.nav.goToWhatCanIMake();

        await whatCanIMakePage.checkHolds('ingredients: picked');
        await whatCanIMakePage.checkRanksRecipesFor('ingredients: picked');
    });

    test('opens from the dashboard', async ({ dashboardPage, whatCanIMakePage }) => {
        await dashboardPage.open();

        await dashboardPage.goToWhatCanIMake();

        await whatCanIMakePage.checkIsShown();
        await whatCanIMakePage.nav.checkMarks('link: what can i make');
    });
});
