import { parseDslArgs, required } from '@feral-auth/ts-simple-dsl';

import { alias, screen } from '../params';
import { createNav } from '../components/nav';

/** The "What can I make?" page, in words. */
export function createWhatCanIMakePage(world, driver) {
    const picker = world.drivers.ingredientPicker;

    return {
        nav: createNav(world, world.drivers.nav),

        /** Opens the page, on optional `screen: desktop | phone` (default desktop). */
        async open(...args) {
            const params = parseDslArgs(args, { screen: screen() });

            await driver.open(params.screen);
        },

        /** The browser is on the page. No parameters. */
        async checkIsShown(...args) {
            parseDslArgs(args, {});

            await driver.isShown();
        },

        /**
         * `ingredients` (a name for them), `count`: finds that many of the
         * most used ingredients by typing them, and chooses them.
         */
        async pickMostUsed(...args) {
            const params = parseDslArgs(args, { ingredients: alias(), count: required().asInteger() });
            const names = driver.ingredientsMostUsedFirst().slice(0, params.count).map(({ value }) => value);

            world.nameIngredients(params.ingredients, names);
            await picker.choose(names);
        },

        /** `ingredients` (a name for them): chooses all that one recipe needs, but not its optional ones. */
        async pickAllButOptional(...args) {
            const params = parseDslArgs(args, { ingredients: alias() });
            const names = driver.allButOptional();

            world.nameIngredients(params.ingredients, names);
            await picker.choose(names);
        },

        /** The picker offers every ingredient but salt, black pepper and water, most used first. No parameters. */
        async checkOffersIngredientsMostUsedFirst(...args) {
            parseDslArgs(args, {});

            await picker.offers(driver.ingredientsMostUsedFirst());
        },

        /** `ingredients`: they are the ones chosen, and no others. */
        async checkHolds(...args) {
            const params = parseDslArgs(args, { ingredients: alias() });

            await picker.holds(world.ingredientsNamed(params.ingredients));
        },

        /**
         * `ingredients`: the page lists every recipe that uses any of them,
         * each saying how many it uses and needs. Those that use the most come
         * first, then those that need the fewest others. Optional ones aren't needed.
         */
        async checkRanksRecipesFor(...args) {
            const params = parseDslArgs(args, { ingredients: alias() });

            await driver.ranksRecipesFor(world.ingredientsNamed(params.ingredients));
        },

        /** `recipe`: opens the first recipe listed, and names it. */
        async openBest(...args) {
            const params = parseDslArgs(args, { recipe: alias() });

            world.nameRecipe(params.recipe, await driver.openBest());
        },
    };
}
