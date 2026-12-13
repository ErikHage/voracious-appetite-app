import { createDrivers } from './drivers/drivers';

/**
 * What a spec has named so far, plus the drivers for this test.
 *
 * Page and component objects are stateless; a recipe chosen on one page is
 * searched for, opened or checked on another, so the names live here. A name
 * stands for what the driver found when it was given (e.g. `{ name }`), since
 * the data is live and a spec can't know it in advance.
 *
 * One world per test, built over Playwright's `page`.
 */
export function createWorld(page) {
    const recipesByAlias = new Map();
    const unscaledYieldsByAlias = new Map();
    const draftsByAlias = new Map();
    const fileNamesByAlias = new Map();

    return {
        /** So a page object can be handed the driver it drives. */
        drivers: createDrivers(page),

        nameRecipe(alias, recipe) {
            if (recipesByAlias.has(alias)) {
                throw new Error(`a recipe called "${alias}" is already chosen in this test -- give the second one another name`);
            }
            recipesByAlias.set(alias, recipe);
        },

        recipeNamed(alias) {
            const recipe = recipesByAlias.get(alias);

            if (recipe === undefined) {
                throw new Error(`no recipe called "${alias}" in this test -- choose one first with recipesPage.chooseRecipe('recipe: ${alias}')`);
            }

            return recipe;
        },

        /** The yield a recipe showed before it was scaled, as `{ value, kind }`. */
        noteUnscaledYield(alias, yieldShown) {
            unscaledYieldsByAlias.set(alias, yieldShown);
        },

        unscaledYieldOf(alias) {
            const yieldShown = unscaledYieldsByAlias.get(alias);

            if (yieldShown === undefined) {
                throw new Error(`recipe "${alias}" was not scaled in this test -- scale it first with recipeDetailsPage.scale('recipe: ${alias}', 'by: ...')`);
            }

            return yieldShown;
        },

        /** A recipe typed or loaded into the Recipe editor, as its file should come out. */
        /** `fileName`, when given, is the file the draft was loaded from. */
        nameDraft(alias, draft, fileName = undefined) {
            if (draftsByAlias.has(alias)) {
                throw new Error(`a draft called "${alias}" is already in this test -- give the second one another name`);
            }
            draftsByAlias.set(alias, draft);
            if (fileName !== undefined) {
                fileNamesByAlias.set(alias, fileName);
            }
        },

        /** The file a draft was loaded from, or undefined when it was not loaded from a file. */
        loadedFileOf(alias) {
            return fileNamesByAlias.get(alias);
        },

        draftNamed(alias) {
            const draft = draftsByAlias.get(alias);

            if (draft === undefined) {
                throw new Error(`no draft called "${alias}" in this test -- write one first with recipeEditorPage.fillIn('recipe: ${alias}')`);
            }

            return draft;
        },

        /**
         * Forgets every name. Nothing to tear down: the suite only reads, and
         * the Recipe editor keeps its draft in the test's own browser.
         */
        async cleanup() {
            recipesByAlias.clear();
            unscaledYieldsByAlias.clear();
            draftsByAlias.clear();
            fileNamesByAlias.clear();
        },
    };
}
