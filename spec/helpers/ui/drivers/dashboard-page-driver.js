import { expectHidden, expectTexts, expectThat, expectUrl, expectVisible } from './assertions';
import { cardTitled } from './cards';
import { openOn, urlOf } from './screens';
import { recipesServiceUrl } from '../setup/config';

/** The dashboard, the app's landing page, as Playwright sees it. */
export function createDashboardPageDriver(page) {
    const main = page.getByRole('main');
    const heading = main.getByRole('heading', { name: 'Voracious Appetite', level: 1 });
    const recipesButton = main.getByRole('button', { name: 'Recipes', exact: true });
    const surpriseButton = main.getByRole('button', { name: 'Surprise me', exact: true });

    const whatCanIMakeButton = main.getByRole('button', { name: 'What can I make?', exact: true });

    const linksIn = list => cardTitled(page, list).getByRole('link');

    return {
        async open(screen) {
            await openOn(page, screen, '');
            await expectVisible(heading, 'opening the dashboard');
        },

        async goToRecipes() {
            await recipesButton.click();
        },

        async goToWhatCanIMake() {
            await whatCanIMakeButton.click();
        },

        /**
         * Returns the recipe the button opened, as `{ name }`, read from the
         * service's answer rather than the page, so the page can be checked
         * against it.
         */
        async surpriseMe() {
            const what = 'opening a surprise recipe';
            const oneRecipe = `${recipesServiceUrl}/recipes/`;
            const answered = page.waitForResponse(response => response.url().startsWith(oneRecipe), { timeout: 10_000 })
                .catch(() => null);

            await surpriseButton.click();

            const response = await answered;
            expectThat(response !== null, 'the app to ask the service for a recipe', 'no such call in 10 seconds', what);
            expectThat(response.status() === 200, 'recipes-service to answer 200', `it answered ${response.status()}`, what);

            return { name: (await response.json()).recipeName };
        },

        async lists(list, recipes) {
            await expectTexts(linksIn(list), recipes.map(({ name }) => name), `listing ${list} on the dashboard`);
        },

        /** Waits for the page alone, so check a list that is there first. */
        async hasNo(list) {
            await expectHidden(cardTitled(page, list), `listing no ${list} on the dashboard`);
        },

        async openRecipe(list, recipe) {
            await linksIn(list).filter({ hasText: recipe.name }).first().click();
        },

        async isShown() {
            const what = 'showing the dashboard';

            await expectUrl(page, urlOf(''), what);
            await expectVisible(heading, what);
        },
    };
}
