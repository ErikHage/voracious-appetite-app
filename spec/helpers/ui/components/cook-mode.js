import { parseDslArgs, required } from '@feral-auth/ts-simple-dsl';

import { alias, position } from '../params';

/**
 * Cook mode, in words: a recipe one step at a time, over its page. A
 * component of a recipe's page, exposed there as `recipeDetailsPage.cookMode`.
 */
export function createCookMode(world, driver) {
    return {
        /**
         * `text`: the browser gets every recipe with that as its first step,
         * as a live one may have no time to count. Comes before the recipe is
         * opened.
         */
        async supposeFirstStepReads(...args) {
            const params = parseDslArgs(args, { text: required() });

            await driver.supposeFirstStepReads(params.text);
        },

        /** `time: 10-15 minutes`: starts the timer that the step shown offers for it. */
        async startTimer(...args) {
            const params = parseDslArgs(args, { time: required() });

            await driver.startTimer(params.time);
        },

        /** `times: 2 minutes, one hour`: the step shown offers a timer for each, and no other. */
        async checkOffersTimers(...args) {
            const params = parseDslArgs(args, { times: required() });

            await driver.offersTimers(params.times.split(', '));
        },

        /** Presses Cook on the recipe's page. No parameters. */
        async open(...args) {
            parseDslArgs(args, {});

            await driver.open();
        },

        /** `with: button | arrow key`: moves on to the next step. */
        async goToNextStep(...args) {
            const params = parseDslArgs(args, { with: required().allowedValues('button', 'arrow key') });

            if (params.with === 'button') {
                await driver.pressNext();
            } else {
                await driver.pressRightArrow();
            }
        },

        /** Closes it, part way through the recipe. No parameters. */
        async close(...args) {
            parseDslArgs(args, {});

            await driver.close();
        },

        /** `position` (1, 2 or 3): it shows that step of the recipe, and says which it is. */
        async checkShowsStep(...args) {
            const params = parseDslArgs(args, { position: position() });

            await driver.showsStep(Number(params.position));
        },

        /**
         * `recipe`: goes through it from the first step to the last, and each
         * reads as the service wrote it at the scale last chosen.
         */
        async checkShowsEveryStepScaled(...args) {
            const params = parseDslArgs(args, { recipe: alias() });

            await driver.showsEveryStepScaled(world.recipeNamed(params.recipe), world.scalingOf(params.recipe).scaledSteps);
        },
    };
}
