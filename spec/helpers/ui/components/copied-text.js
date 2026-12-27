import { parseDslArgs } from '@feral-auth/ts-simple-dsl';

import { alias, outcome, scaleFactor } from '../params';

/**
 * A recipe copied as text, in words. A component of a recipe's page, exposed
 * there as `recipeDetailsPage.copiedText`.
 */
export function createCopiedText(world, driver) {
    return {
        /** Presses Copy as text, and sees the app say that it copied. No parameters. */
        async copy(...args) {
            parseDslArgs(args, {});

            await driver.copy();
        },

        /**
         * `recipe`, `nutrition` (included | left out): the clipboard holds that
         * recipe, with its ingredients and steps.
         */
        async checkHolds(...args) {
            const params = parseDslArgs(args, { recipe: alias(), nutrition: outcome('included', 'left out') });
            const recipe = world.recipeNamed(params.recipe);

            if (params.nutrition === 'included') {
                await driver.holdsWithNutrition(recipe);
            } else {
                await driver.holdsWithoutNutrition(recipe);
            }
        },

        /** `recipe`, `at` (2 or 3): the text has the scaled yield and steps, and names the scale. */
        async checkHoldsScaled(...args) {
            const params = parseDslArgs(args, { recipe: alias(), at: scaleFactor() });

            await driver.holdsScaled(world.recipeNamed(params.recipe), Number(params.at),
                world.scalingOf(params.recipe));
        },
    };
}
