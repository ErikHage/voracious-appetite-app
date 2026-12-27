import { parseDslArgs } from '@feral-auth/ts-simple-dsl';

import { alias, screen } from '../params';
import { createCommandPalette } from '../components/command-palette';
import { createBreadcrumbs } from '../components/breadcrumbs';
import { createNav } from '../components/nav';

/** The dashboard, the app's landing page, in words. */
export function createDashboardPage(world, driver) {
    return {
        nav: createNav(world, world.drivers.nav),
        breadcrumbs: createBreadcrumbs(world, world.drivers.breadcrumbs),
        palette: createCommandPalette(world, world.drivers.commandPalette),

        /** Opens the page, on optional `screen: desktop | phone` (default desktop). */
        async open(...args) {
            const params = parseDslArgs(args, { screen: screen() });

            await driver.open(params.screen);
        },

        /** Follows the Recipes button on the page itself. No parameters. */
        async goToRecipes(...args) {
            parseDslArgs(args, {});

            await driver.goToRecipes();
        },

        /** `recipe`: follows the Surprise me button, and names the recipe it opened. */
        async surpriseMe(...args) {
            const params = parseDslArgs(args, { recipe: alias() });

            world.nameRecipe(params.recipe, await driver.surpriseMe());
        },

        /** The browser is on the dashboard. No parameters. */
        async checkIsShown(...args) {
            parseDslArgs(args, {});

            await driver.isShown();
        },
    };
}
