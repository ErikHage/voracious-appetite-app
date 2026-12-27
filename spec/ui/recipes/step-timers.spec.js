import { test } from '../../helpers/ui/ui-test';

test.describe('Step timers', () => {
    test.beforeEach(async ({ recipesPage }) => {
        await recipesPage.timers.controlTime();
        await recipesPage.open();
        await recipesPage.chooseRecipe('recipe: chosen');
    });

    test('ring at the low end of a range, then offer the rest', async ({ recipesPage, recipeDetailsPage }) => {
        const { cookMode, timers } = recipeDetailsPage;
        await cookMode.supposeFirstStepReads('text: Simmer for 10-15 minutes.');
        await recipesPage.openRecipe('recipe: chosen');
        await cookMode.open();

        await cookMode.startTimer('time: 10-15 minutes');
        await timers.letPass('minutes: 9');
        await timers.checkRunning('recipe: chosen', 'step: 1');
        await timers.letPass('minutes: 1');
        await timers.checkRinging('recipe: chosen', 'step: 1');

        await timers.runOn('offer: 5 more minutes');
        await timers.checkRunning('recipe: chosen', 'step: 1');
        await timers.letPass('minutes: 5');
        await timers.checkRinging('recipe: chosen', 'step: 1');
    });

    test('keep going on other pages and over a reload', async ({ recipesPage, recipeDetailsPage }) => {
        await recipeDetailsPage.cookMode.supposeFirstStepReads('text: Chill for an hour.');
        await recipesPage.openRecipe('recipe: chosen');
        await recipeDetailsPage.cookMode.open();
        await recipeDetailsPage.cookMode.startTimer('time: an hour');
        await recipeDetailsPage.cookMode.goToNextStep('with: button');
        await recipeDetailsPage.cookMode.close();
        await recipeDetailsPage.timers.checkRunning('recipe: chosen', 'step: 1');

        await recipeDetailsPage.nav.goToRecipes();
        await recipesPage.checkIsShown();
        await recipesPage.timers.checkRunning('recipe: chosen', 'step: 1');
        await recipesPage.open('screen: phone');
        await recipesPage.timers.checkRunning('recipe: chosen', 'step: 1');

        await recipesPage.timers.letPass('minutes: 60');
        await recipesPage.timers.checkRinging('recipe: chosen', 'step: 1');
        await recipesPage.timers.dismiss();
        await recipesPage.timers.checkNone();
    });

    test('are offered for exact times of up to 4 hours', async ({ recipesPage, recipeDetailsPage }) => {
        await recipeDetailsPage.cookMode.supposeFirstStepReads(
            'text: Stir for a few minutes, fry for 2 minutes, bake for one hour, then chill for 8 hours.');
        await recipesPage.openRecipe('recipe: chosen');
        await recipeDetailsPage.cookMode.open();

        await recipeDetailsPage.cookMode.checkOffersTimers('times: 2 minutes, one hour');
    });
});
