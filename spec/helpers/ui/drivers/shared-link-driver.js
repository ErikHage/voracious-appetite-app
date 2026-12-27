import { expectText, expectThat } from './assertions';
import { urlOf } from './screens';

/** Sharing a recipe on a computer, which copies its link, as Playwright sees it. */
export function createSharedLinkDriver(page) {
    const toast = page.locator('.fr-snackbar-queue__toast').getByRole('status');

    return {
        async copy() {
            await page.context().grantPermissions(['clipboard-read', 'clipboard-write']);
            await page.getByRole('main').getByRole('button', { name: 'Share', exact: true }).click();
            await expectText(toast, 'Link copied', 'sharing the recipe');
        },

        async open() {
            const link = await page.evaluate(() => navigator.clipboard.readText());

            expectThat(link.startsWith(urlOf('recipes/')), 'the address of a recipe in the app', `"${link}"`, 'opening the shared link');
            await page.goto(link);
        },
    };
}
