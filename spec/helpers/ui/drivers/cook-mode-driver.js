import { expectHidden, expectText, expectTexts, expectVisible } from './assertions';
import { cardTitled } from './cards';
import { recipesServiceUrl } from '../setup/config';

/** Cook mode's dialog over a recipe's page, as Playwright sees it. */
export function createCookModeDriver(page) {
    const dialog = page.getByRole('dialog');
    // The recipe's own list, on the page behind the dialog
    const steps = cardTitled(page, 'Steps').locator('ol > li');

    return {
        /** The rest of each recipe stays as the service sent it. */
        async supposeFirstStepReads(text) {
            await page.route(`${recipesServiceUrl}/recipes/*`, async (route) => {
                const response = await route.fetch();
                const recipe = await response.json();
                const [first, ...others] = recipe.steps;

                await route.fulfill({ response, json: { ...recipe, steps: [{ ...first, text }, ...others] } });
            });
        },

        async startTimer(time) {
            await dialog.getByRole('button', { name: `Start a timer: ${time}`, exact: true }).click();
        },

        async offersTimers(times) {
            await expectTexts(dialog.getByRole('button', { name: /^Start a timer: / }), times, 'offering timers for the step shown');
        },

        async open() {
            await page.getByRole('main').getByRole('button', { name: 'Cook', exact: true }).click();
            await expectVisible(dialog, 'opening cook mode');
        },

        async pressNext() {
            await dialog.getByRole('button', { name: 'Next', exact: true }).click();
        },

        async pressRightArrow() {
            await page.keyboard.press('ArrowRight');
        },

        async close() {
            await dialog.getByRole('button', { name: 'Close', exact: true }).click();
            await expectHidden(dialog, 'closing cook mode');
        },

        /** From the first step, pressing Next. `scaledSteps` are the texts the service sent at the new scale. */
        async showsEveryStepScaled(recipe, scaledSteps) {
            for (const [index, text] of scaledSteps.entries()) {
                const what = `showing step ${index + 1} of recipe "${recipe.name}" scaled, in cook mode`;

                if (index > 0) {
                    await this.pressNext();
                }
                await expectVisible(dialog.getByText(`Step ${index + 1} of ${scaledSteps.length}`, { exact: true }), what);
                await expectText(dialog.locator('.cook-mode-step'), text, what);
            }
        },

        async showsStep(position) {
            const what = `showing step ${position} in cook mode`;
            const text = (await steps.nth(position - 1).textContent()).trim();

            await expectVisible(dialog.getByText(`Step ${position} of ${await steps.count()}`, { exact: true }), what);
            await expectText(dialog.locator('.cook-mode-step'), text, what);
        },
    };
}
