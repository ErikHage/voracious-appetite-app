import { parseDslArgs } from '@feral-auth/ts-simple-dsl';

import { alias } from '../params';

/**
 * The keyword picker beside the search, in words. A component of the recipes
 * page, exposed there as `recipesPage.keywords`.
 */
export function createRecipeKeywords(world, driver) {
    return {
        /** `recipe`: finds each of its keywords by typing it, and chooses it. */
        async chooseThoseOf(...args) {
            const params = parseDslArgs(args, { recipe: alias() });

            await driver.choose(world.recipeNamed(params.recipe).keywords);
        },

        /** `recipe`: removes each of its keywords from those chosen. */
        async removeThoseOf(...args) {
            const params = parseDslArgs(args, { recipe: alias() });

            await driver.remove(world.recipeNamed(params.recipe).keywords);
        },

        /** `recipe`: its keywords are the ones chosen, and no others. */
        async checkHoldsThoseOf(...args) {
            const params = parseDslArgs(args, { recipe: alias() });

            await driver.holds(world.recipeNamed(params.recipe).keywords);
        },
    };
}
