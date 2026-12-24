import { parseDslArgs } from '@feral-auth/ts-simple-dsl';

import { alias, position, positions, positionsIn } from '../params';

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

        /** `recipe`: every step reads as the service wrote it at the scale last chosen. */
        async checkScaled(...args) {
            const params = parseDslArgs(args, { recipe: alias() });

            await driver.showsScaled(world.recipeNamed(params.recipe), world.scalingOf(params.recipe).scaledSteps);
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
