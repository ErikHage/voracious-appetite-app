import { parseDslArgs, required } from '@feral-auth/ts-simple-dsl';

import { alias, position } from '../params';

/**
 * The timers started from a recipe's steps, in words. They show on every
 * page, and in cook mode, so page objects expose this as `timers`.
 */
export function createTimers(world, driver) {
    return {
        /**
         * Lets a test move time on with `letPass`. Comes before the test opens
         * a page. No parameters.
         */
        async controlTime(...args) {
            parseDslArgs(args, {});

            await driver.controlTime();
        },

        /** `minutes`: that long goes by. */
        async letPass(...args) {
            const params = parseDslArgs(args, { minutes: required() });

            await driver.letPass(Number(params.minutes));
        },

        /** `recipe`, `step` (1, 2 or 3): one timer shows, for that step, with time left. */
        async checkRunning(...args) {
            const params = parseDslArgs(args, { recipe: alias(), step: position() });

            await driver.isRunning(world.recipeNamed(params.recipe), Number(params.step));
        },

        /** `recipe`, `step` (1, 2 or 3): one timer shows, for that step, and its time is up. */
        async checkRinging(...args) {
            const params = parseDslArgs(args, { recipe: alias(), step: position() });

            await driver.isRinging(world.recipeNamed(params.recipe), Number(params.step));
        },

        /** `offer: 5 more minutes`: takes up the rest of a range that a ringing timer offers. */
        async runOn(...args) {
            const params = parseDslArgs(args, { offer: required() });

            await driver.runOn(params.offer);
        },

        /** Dismisses the timer that rings. No parameters. */
        async dismiss(...args) {
            parseDslArgs(args, {});

            await driver.dismiss();
        },

        /** No timer shows. No parameters. */
        async checkNone(...args) {
            parseDslArgs(args, {});

            await driver.showsNone();
        },
    };
}
