import { expectEach, expectHidden, expectText, expectThat, expectVisible } from './assertions';

/** The sheet a recipe's page prints, as Playwright sees it. It has no role on screen, where it is hidden. */
export function createPrintedSheetDriver(page) {
    const sheet = page.locator('.recipe-sheet');
    const heading = sheet.getByRole('heading', { level: 1 });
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

        /** `before` is the yield as `{ value, kind }` before it was scaled. */
        async printsScaled(recipe, scale, before) {
            const what = `printing recipe "${recipe.name}" at ${scale}`;
            const value = Math.round(before.value * scale * 100) / 100;

            await expectText(heading, recipe.name, what);
            await expectVisible(facts.getByText(`Yield: ${value} ${before.kind}`, { exact: true }), what);
            await expectVisible(facts.getByText(`Scale: ${scale}×`, { exact: true }), what);
        },
    };
}
