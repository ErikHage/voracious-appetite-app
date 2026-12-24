import { parseDslArgs } from '@feral-auth/ts-simple-dsl';

import { position, positions, positionsIn } from '../params';

/**
 * The "Steps" card, in words. A component of a recipe's page,
 * exposed there as `recipeDetailsPage.steps`.
 */
export function createPreparationSteps(world, driver) {
    return {
        /** At least one step, each worded, in a numbered list. No parameters. */
        async checkNumbersSteps(...args) {
            parseDslArgs(args, {});

            await driver.numbersSteps();
        },

        /** `position` (1, 2 or 3): ticks off the step there, by its text. */
        async tick(...args) {
            const params = parseDslArgs(args, { position: position() });

            await driver.tick(Number(params.position));
        },

        /** `positions` (`1`, `1, 2` or `none`): exactly those steps are ticked. */
        async checkTicked(...args) {
            const params = parseDslArgs(args, { positions: positions() });

            await driver.areTicked(positionsIn(params.positions));
        },
    };
}
