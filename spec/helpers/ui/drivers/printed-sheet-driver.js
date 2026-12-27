import { expectEach, expectHidden, expectText, expectTexts, expectThat, expectVisible } from './assertions';

/** The sheet a recipe's page prints, as Playwright sees it. It has no role on screen, where it is hidden. */
export function createPrintedSheetDriver(page) {
    const sheet = page.locator('.recipe-sheet');
    const heading = sheet.getByRole('heading', { level: 1 });
    const nutrition = sheet.getByText(/^Nutrition per serving/);
    const facts = sheet.locator('.recipe-sheet__facts');

    return {
        /**
         * Presses Print, with the browser's print dialog swapped for a count,
         * as no test can close that dialog. Then shows the page as printed.
         */
        async print() {
            const what = 'printing the recipe';

            await expectHidden(sheet, `${what}: the sheet on screen, before`);
            await page.evaluate(() => {
                window.printsAsked = 0;
                window.print = () => { window.printsAsked += 1; };
            });
            await page.getByRole('main').getByRole('button', { name: 'Print', exact: true }).click();

            const asked = await page.evaluate(() => window.printsAsked);
            expectThat(asked === 1, 'the browser to be asked to print once', `asked ${asked} times`, what);
            await page.emulateMedia({ media: 'print' });
        },

        async printsOnly(recipe) {
            const what = `printing recipe "${recipe.name}"`;

            await expectText(heading, recipe.name, what);
            await expectVisible(heading, what);
            await expectHidden(page.getByRole('main'), `${what}: the app around it`);

            for (const list of ['ul', 'ol']) {
                const texts = (await sheet.locator(`${list} > li`).allTextContents()).map(text => text.trim());
                expectThat(texts.length > 0, `items in its ${list}`, 'none', what);
                expectEach(texts, text => text !== '', 'worded', what);
            }
        },

        async printsNutrition() {
            const what = 'printing the nutrition';

            await expectVisible(nutrition, what);
            // A serving size only when it is not simply one serving
            await expectText(nutrition, /^Nutrition per serving( \(.+\))?: \d\S* calories, .*\d g protein$/, what);
        },

        async printsNoNutrition() {
            const what = 'printing without the nutrition';

            // The control: there is a sheet to have it
            await expectVisible(heading, what);
            await expectHidden(nutrition, what);
        },

        /** `unscaledYield` is `{ value, kind }`; `scaledSteps` the texts the service sent at `scale`. */
        async printsScaled(recipe, scale, { unscaledYield, scaledSteps }) {
            const what = `printing recipe "${recipe.name}" at ${scale}`;
            const value = Math.round(unscaledYield.value * scale * 100) / 100;

            await expectText(heading, recipe.name, what);
            await expectVisible(facts.getByText(`Yield: ${value} ${unscaledYield.kind}`, { exact: true }), what);
            await expectVisible(facts.getByText(`Scale: ${scale}×`, { exact: true }), what);
            await expectTexts(sheet.locator('ol > li'), scaledSteps, `${what}: its steps`);
        },
    };
}
