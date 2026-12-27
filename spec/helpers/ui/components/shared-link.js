import { parseDslArgs } from '@feral-auth/ts-simple-dsl';

/**
 * A link to a recipe, in words. A component of a recipe's page, exposed there
 * as `recipeDetailsPage.sharedLink`. Where the link leads is checked by the
 * recipe's page.
 */
export function createSharedLink(world, driver) {
    return {
        /** Presses Share, and sees the app say that it copied the link. No parameters. */
        async copy(...args) {
            parseDslArgs(args, {});

            await driver.copy();
        },

        /** Opens the copied link, as someone sent it would. No parameters. */
        async open(...args) {
            parseDslArgs(args, {});

            await driver.open();
        },
    };
}
