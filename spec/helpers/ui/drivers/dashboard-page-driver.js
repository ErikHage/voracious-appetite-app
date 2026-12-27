import { expectThat, expectUrl, expectVisible } from './assertions';
import { openOn, urlOf } from './screens';
import { recipesServiceUrl } from '../setup/config';

/** The dashboard, the app's landing page, as Playwright sees it. */
export function createDashboardPageDriver(page) {
    const main = page.getByRole('main');
    const heading = main.getByRole('heading', { name: 'Voracious Appetite', level: 1 });
    const recipesButton = main.getByRole('button', { name: 'Recipes', exact: true });
    const surpriseButton = main.getByRole('button', { name: 'Surprise me', exact: true });

    return {
        async open(screen) {
            await openOn(page, screen, '');
            await expectVisible(heading, 'opening the dashboard');
        },

        async goToRecipes() {
            await recipesButton.click();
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

        async isShown() {
            const what = 'showing the dashboard';

            await expectUrl(page, urlOf(''), what);
            await expectVisible(heading, what);
        },
    };
}
