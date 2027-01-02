import { optional, parseDslArgs, required } from '@feral-auth/ts-simple-dsl';

import { alias, screen } from '../params';
import { aDraft, anOldRecipeFile, draftFlaws } from '../drafts';
import { createBreadcrumbs } from '../components/breadcrumbs';
import { createNav } from '../components/nav';

/**
 * The Recipe editor page, in words.
 *
 * A recipe a test writes into the form, or loads into it, is named in the
 * world as the file it should come out as. No locators and no assertions live
 * here; the driver owns both.
 */
export function createRecipeEditorPage(world, driver) {
    return {
        nav: createNav(world, world.drivers.nav),
        breadcrumbs: createBreadcrumbs(world, world.drivers.breadcrumbs),

        /**
         * Opens the page and waits for it to show, on optional
         * `screen: desktop | phone` (default desktop). The form starts as a new
         * recipe, whatever the browser kept from before.
         */
        async open(...args) {
            const params = parseDslArgs(args, { screen: screen() });

            await driver.open(params.screen);
        },

        /** The browser is on the Recipe editor. No parameters. */
        async checkIsShown(...args) {
            parseDslArgs(args, {});

            await driver.isShown();
        },

        /** Reloads the page, as a closed and reopened tab would. No parameters. */
        async reload(...args) {
            parseDslArgs(args, {});

            await driver.reload();
        },

        /**
         * Types a new recipe into the form: `recipe` (the alias), optional
         * `flaw: none | no yield` (one rule to break; default none).
         */
        async fillIn(...args) {
            const params = parseDslArgs(args, {
                recipe: alias(),
                flaw: optional().allowedValues(...draftFlaws).withDefault('none'),
            });
            const draft = aDraft(params.flaw);

            await driver.fillIn(draft);
            world.nameDraft(params.recipe, draft);
        },

        /**
         * Loads a recipe file written before the standards (amounts as text,
         * steps numbered from 0) through the Load dialog: `recipe` (the alias),
         * optional `as file` (a file name: choose the file under that name;
         * without it, paste the JSON).
         */
        async loadOldRecipeFile(...args) {
            const params = parseDslArgs(args, { recipe: alias(), 'as file': optional() });
            const file = anOldRecipeFile();
            const fileName = params['as file'];

            if (fileName === undefined) {
                await driver.loadPasted(file);
            } else {
                await driver.loadFile(file, fileName);
            }
            world.nameDraft(params.recipe, file, fileName);
        },

        /** Converts the form to JSON, which also checks it. No parameters. */
        async convertToJson(...args) {
            parseDslArgs(args, {});

            await driver.convertToJson();
        },

        /** recipes-service stops answering the page's check. No parameters. */
        async loseRecipesService(...args) {
            parseDslArgs(args, {});

            await driver.loseRecipesService();
        },

        /** `path`: follows the link of the problem about that path, to its field. */
        async goToProblem(...args) {
            const params = parseDslArgs(args, { path: required() });

            await driver.goToProblem(params.path);
        },

        /**
         * `recipe`: the JSON tab shows its file name and its file, with the
         * numbers as numbers and the steps numbered from 1. The file name is
         * the one it was loaded from, or else the one its name gives.
         */
        async checkJsonShows(...args) {
            const params = parseDslArgs(args, { recipe: alias() });

            await driver.jsonShows(world.draftNamed(params.recipe), world.loadedFileOf(params.recipe));
        },

        /** `recipe`: Download saves its file, under its file name. */
        async checkDownloads(...args) {
            const params = parseDslArgs(args, { recipe: alias() });

            await driver.downloads(world.draftNamed(params.recipe), world.loadedFileOf(params.recipe));
        },

        /** `recipe`: Copy puts the JSON shown on the clipboard, and the app says so. */
        async checkCopies(...args) {
            const params = parseDslArgs(args, { recipe: alias() });

            await driver.copies(world.draftNamed(params.recipe));
        },

        /** With a browser that refuses the clipboard, Copy says that it failed. No parameters. */
        async checkSaysCopyWasRefused(...args) {
            parseDslArgs(args, {});

            await driver.saysCopyWasRefused();
        },

        /** recipes-service found nothing wrong. No parameters. */
        async checkFindsNoProblems(...args) {
            parseDslArgs(args, {});

            await driver.findsNoProblems();
        },

        /** `severity: error | warning`, `path`: the problems list that problem. */
        async checkReports(...args) {
            const params = parseDslArgs(args, {
                severity: required().allowedValues('error', 'warning'),
                path: required(),
            });

            await driver.reports(params.severity, params.path);
        },

        /** The page says recipes-service did not answer, in place of the problems. No parameters. */
        async checkSaysRecipesServiceDidNotAnswer(...args) {
            parseDslArgs(args, {});

            await driver.saysRecipesServiceDidNotAnswer();
        },

        /** `field` (its label, e.g. `Yield`): it has the cursor. */
        async checkFieldHasFocus(...args) {
            const params = parseDslArgs(args, { field: required() });

            await driver.fieldHasFocus(params.field);
        },

        /** `recipe`: the form holds its name. */
        async checkFormHolds(...args) {
            const params = parseDslArgs(args, { recipe: alias() });

            await driver.formHolds(world.draftNamed(params.recipe));
        },
    };
}
