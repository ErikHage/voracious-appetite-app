import { parseDslArgs } from '@feral-auth/ts-simple-dsl';

import { alias, outcome, scaleFactor } from '../params';

/**
 * What a recipe's page prints, in words. A component of a recipe's page,
 * exposed there as `recipeDetailsPage.sheet`.
 */
export function createPrintedSheet(world, driver) {
    return {
        /** Presses Print, and from then on the page is seen as paper would show it. No parameters. */
        async print(...args) {
            parseDslArgs(args, {});

            await driver.print();
        },

        /** `recipe`: only that recipe's sheet is printed, with its ingredients and steps. */
        async checkPrints(...args) {
            const params = parseDslArgs(args, { recipe: alias() });

            await driver.printsOnly(world.recipeNamed(params.recipe));
        },

        /** `expect` (included | left out): whether the sheet has a line of nutrition. */
        async checkNutrition(...args) {
            const params = parseDslArgs(args, { expect: outcome('included', 'left out') });

            if (params.expect === 'included') {
                await driver.printsNutrition();
            } else {
                await driver.printsNoNutrition();
            }
        },

        /** `recipe`, `at` (2 or 3): the sheet has the scaled yield and steps, and names the scale. */
        async checkPrintsScaled(...args) {
            const params = parseDslArgs(args, { recipe: alias(), at: scaleFactor() });

            await driver.printsScaled(world.recipeNamed(params.recipe), Number(params.at),
                world.scalingOf(params.recipe));
        },
    };
}
