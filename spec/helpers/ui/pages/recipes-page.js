import { optional, parseDslArgs } from '@feral-auth/ts-simple-dsl';

import { alias, screen } from '../params';
import { createCommandPalette } from '../components/command-palette';
import { createBreadcrumbs } from '../components/breadcrumbs';
import { createNav } from '../components/nav';
import { createRecipeKeywords } from '../components/recipe-keywords';
import { createRecipeSearch } from '../components/recipe-search';
import { createTimers } from '../components/timers';

/**
 * The recipe list page, in words.
 *
 * Parses each step's "name: value" arguments, resolves names through the
 * world, and delegates to the driver. No locators and no assertions live
 * here; the drivers own both. Parts of the page that are their own component
 * (the search box) are exposed as properties.
 */
export function createRecipesPage(world, driver) {
    return {
        nav: createNav(world, world.drivers.nav),
        breadcrumbs: createBreadcrumbs(world, world.drivers.breadcrumbs),
        palette: createCommandPalette(world, world.drivers.commandPalette),
        timers: createTimers(world, world.drivers.timers),

        /** The search box above the list. */
        search: createRecipeSearch(world, world.drivers.recipeSearch),

        /** The keyword picker beside it. */
        keywords: createRecipeKeywords(world, world.drivers.recipeKeywords),

        /**
         * Opens the page and waits for it to show, on optional
         * `screen: desktop | phone` (default desktop).
         */
        async open(...args) {
            const params = parseDslArgs(args, { screen: screen() });

            await driver.open(params.screen);
        },

        /** Turns "Favourites only" on. No parameters. */
        async showFavouritesOnly(...args) {
            parseDslArgs(args, {});

            await driver.showFavouritesOnly();
        },

        /** `recipe`: "Favourites only" is on, and it is the one recipe listed. */
        async checkListsOnlyFavourite(...args) {
            const params = parseDslArgs(args, { recipe: alias() });

            await driver.listsOnlyFavourite(world.recipeNamed(params.recipe));
        },

        /** The list says that there are no favourites yet. No parameters. */
        async checkHasNoFavourites(...args) {
            parseDslArgs(args, {});

            await driver.hasNoFavourites();
        },

        /** `recipe`: opens it from the list. */
        async openRecipe(...args) {
            const params = parseDslArgs(args, { recipe: alias() });

            await driver.openRecipe(world.recipeNamed(params.recipe));
        },

        /** The browser is on the recipes page. No parameters. */
        async checkIsShown(...args) {
            parseDslArgs(args, {});

            await driver.isShown();
        },

        /**
         * Names a recipe from the list, for later steps: `recipe` (the alias)
         * and optional `words: any | several` (how many words its name must
         * have; default `any`) and `keywords: any | several` (`several` of
         * them, which some other recipe has only in part; default `any`). The
         * first listed recipe that fits, and isn't chosen yet, is chosen.
         */
        async chooseRecipe(...args) {
            const params = parseDslArgs(args, {
                recipe: alias(),
                words: optional().allowedValues('any', 'several').withDefault('any'),
                keywords: optional().allowedValues('any', 'several').withDefault('any'),
            });

            world.nameRecipe(params.recipe, await driver.chooseRecipe({
                severalWords: params.words === 'several',
                severalKeywords: params.keywords === 'several',
                except: world.recipesNamed(),
            }));
        },

        /**
         * The list shows every recipe the app loaded, sorted by name, and the
         * counter agrees. No parameters.
         */
        async checkListsEveryRecipeByName(...args) {
            parseDslArgs(args, {});

            await driver.listsEveryRecipeByName();
        },

        /**
         * `recipe`: the search narrowed the list, and the recipe is in what
         * is left.
         */
        async checkSearchFound(...args) {
            const params = parseDslArgs(args, { recipe: alias() });

            await driver.searchFound(world.recipeNamed(params.recipe));
        },

        /** The keyword picker offers each keyword with its number of recipes, most used first. No parameters. */
        async checkOffersKeywordsMostUsedFirst(...args) {
            parseDslArgs(args, {});

            await world.drivers.recipeKeywords.offers(driver.keywordsMostUsedFirst());
        },

        /** `recipe`: the list is exactly the recipes that have every keyword it has, sorted by name. */
        async checkListsOnlyRecipesWithKeywordsOf(...args) {
            const params = parseDslArgs(args, { recipe: alias() });

            await driver.listsOnlyRecipesWithKeywords(world.recipeNamed(params.recipe).keywords);
        },

        /** The search left nothing in the list. No parameters. */
        async checkSearchFoundNothing(...args) {
            parseDslArgs(args, {});

            await driver.searchFoundNothing();
        },
    };
}
