import { parseDslArgs } from '@feral-auth/ts-simple-dsl';

import { position, positions, positionsIn } from '../params';

/**
 * The "Ingredients" card, in words. A component of a recipe's page,
 * exposed there as `recipeDetailsPage.ingredients`.
 */
export function createIngredientsList(world, driver) {
    return {
        /** At least one ingredient, each with an amount and a name. No parameters. */
        async checkListsIngredients(...args) {
            parseDslArgs(args, {});

            await driver.listsIngredients();
        },

        /** `position` (1, 2 or 3): ticks off the ingredient there, by its text. */
        async tick(...args) {
            const params = parseDslArgs(args, { position: position() });

            await driver.tick(Number(params.position));
        },

        /** `positions` (`1`, `1, 2` or `none`): exactly those ingredients are ticked. */
        async checkTicked(...args) {
            const params = parseDslArgs(args, { positions: positions() });

            await driver.areTicked(positionsIn(params.positions));
        },

        /** Presses Clear ticks, which clears the steps' ticks too. No parameters. */
        async clearTicks(...args) {
            parseDslArgs(args, {});

            await driver.clearTicks();
        },
    };
}
