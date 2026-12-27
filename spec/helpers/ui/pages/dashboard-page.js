import { parseDslArgs, required } from '@feral-auth/ts-simple-dsl';

import { alias, recipeList, screen } from '../params';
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

        /** Follows the What can I make? button on the page itself. No parameters. */
        async goToWhatCanIMake(...args) {
            parseDslArgs(args, {});

            await driver.goToWhatCanIMake();
        },

        /** `recipe`: follows the Surprise me button, and names the recipe it opened. */
        async surpriseMe(...args) {
            const params = parseDslArgs(args, { recipe: alias() });

            world.nameRecipe(params.recipe, await driver.surpriseMe());
        },

        /**
         * `list` (Favourites | Recently viewed), `recipes: first, second`: that
         * list links to those recipes, in that order, and no others.
         */
        async checkLists(...args) {
            const params = parseDslArgs(args, { list: recipeList(), recipes: required() });

            await driver.lists(params.list, params.recipes.split(', ').map(name => world.recipeNamed(name)));
        },

        /** `list` (Favourites | Recently viewed): there is no such list. */
        async checkHasNo(...args) {
            const params = parseDslArgs(args, { list: recipeList() });

            await driver.hasNo(params.list);
        },

        /** `list` (Favourites | Recently viewed), `recipe`: opens it from that list. */
        async openRecipe(...args) {
            const params = parseDslArgs(args, { list: recipeList(), recipe: alias() });

            await driver.openRecipe(params.list, world.recipeNamed(params.recipe));
        },

        /** The browser is on the dashboard. No parameters. */
        async checkIsShown(...args) {
            parseDslArgs(args, {});

            await driver.isShown();
        },
    };
}
