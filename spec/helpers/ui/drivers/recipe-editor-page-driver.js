import { readFile } from 'node:fs/promises';

import {
    expectEqual,
    expectFocused,
    expectHidden,
    expectText,
    expectThat,
    expectUrl,
    expectValue,
    expectVisible,
} from './assertions';
import { openOn, urlOf } from './screens';

// The rules the editor follows, re-stated rather than imported from src/, so
// a change to them breaks this test instead of silently agreeing with it

/** `Crispy Oven Fries` -> `crispy-oven-fries.json`, as STANDARDS.md names a file. */
const fileNameFor = recipeName => `${recipeName.trim().toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')}.json`;

const UUID_V4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

/** A number written as text is a number in the file. */
const asNumber = value => (typeof value === 'string' ? Number(value) : value);

/**
 * The file the editor should make of a recipe: its numbers as numbers and its
 * steps numbered from 1. A recipe typed in has no id of its own: the editor
 * makes one, which is checked apart.
 */
const expectedFile = recipe => ({
    ...(recipe.recipeId === undefined ? {} : { recipeId: recipe.recipeId }),
    recipeName: recipe.recipeName,
    ...(recipe.source === undefined ? {} : { source: recipe.source }),
    prep: recipe.prep,
    cook: recipe.cook,
    yield: { ...recipe.yield, value: asNumber(recipe.yield.value) },
    ingredients: recipe.ingredients.map(ingredient => ({
        ...ingredient,
        quantity: { ...ingredient.quantity, value: asNumber(ingredient.quantity.value) },
    })),
    steps: recipe.steps.map((step, i) => ({ id: i + 1, text: step.text })),
    keywords: recipe.keywords,
    nutrition: recipe.nutrition,
});

const fieldText = value => (value === null || value === undefined ? '' : String(value));

/**
 * The Recipe editor, as Playwright sees it. Owns the locators and every
 * assertion about this page.
 *
 * The check goes to the live recipes-service. Every recipe a test writes has
 * a name no live recipe has, so the service has nothing to say about it but
 * what the test broke on purpose.
 */
export function createRecipeEditorPageDriver(page) {
    const heading = page.getByRole('heading', { name: 'Recipe editor', level: 1 });
    const field = label => page.getByLabel(label, { exact: true });
    const loadDialog = page.getByRole('dialog', { name: 'Load a recipe', exact: true });
    const ingredientRow = i => page.locator('.ingredient-row').nth(i);
    const tab = name => page.getByRole('tab', { name, exact: true });
    const button = name => page.getByRole('button', { name, exact: true });
    const json = page.getByRole('region', { name: 'Recipe JSON' });
    const problems = page.locator('#recipe-problems');
    const toast = page.locator('.fr-snackbar-queue__toast').getByRole('status');

    async function type(label, value, within = page) {
        await within.getByLabel(label, { exact: true }).fill(fieldText(value));
    }

    async function shownFile(what) {
        await tab('JSON').click();
        await expectVisible(json, what);
        return JSON.parse(await json.textContent());
    }

    return {
        async open(screen) {
            await openOn(page, screen, 'recipe-editor');
            await expectVisible(heading, 'opening the Recipe editor');
        },

        async isShown() {
            const what = 'checking the browser is on the Recipe editor';

            await expectUrl(page, urlOf('recipe-editor'), what);
            await expectVisible(heading, what);
        },

        async reload() {
            await page.reload();
            await expectVisible(heading, 'reloading the Recipe editor');
        },

        /** Types `draft` into the form, adding a row for each ingredient and step past the first. */
        async fillIn(draft) {
            await type('Recipe name', draft.recipeName);
            await type('Source', draft.source.name);
            await type('Source link', draft.source.url);
            await type('Keywords', draft.keywords.join(', '));
            await type('Prep time', draft.prep.value);
            await type('Cook time', draft.cook.value);
            await type('Yield', draft.yield.value);
            await type('Yield kind', draft.yield.kind);

            for (const [i, ingredient] of draft.ingredients.entries()) {
                if (i > 0) {
                    await button('Add ingredient').click();
                }
                const row = ingredientRow(i);
                await type(`Ingredient ${i + 1}`, ingredient.name, row);
                await type('Amount', ingredient.quantity.value, row);
                await type('Unit', ingredient.quantity.kind, row);
                await type('Notes', ingredient.notes, row);
            }
            for (const [i, step] of draft.steps.entries()) {
                if (i > 0) {
                    await button('Add step').click();
                }
                await type(`Step ${i + 1}`, step.text);
            }

            const { nutrition } = draft;
            await type('Serving size', nutrition.servingSize.value);
            await type('Serving size type', nutrition.servingSize.type);
            await type('Calories', nutrition.calories);
            await type('Fats (g)', nutrition.fats);
            await type('Carbohydrates (g)', nutrition.carbohydrates);
            await type('Sugars (g)', nutrition.sugars);
            await type('Protein (g)', nutrition.protein);
        },

        async loadPasted(file) {
            const what = 'loading a pasted recipe file';

            await button('Load').click();
            await expectVisible(loadDialog, `${what}, the Load dialog`);
            await loadDialog.getByLabel('Or paste the recipe JSON', { exact: true }).fill(JSON.stringify(file));
            await loadDialog.getByRole('button', { name: 'Load pasted JSON', exact: true }).click();
            await expectHidden(loadDialog, `${what}, the Load dialog`);
            await expectValue(field('Recipe name'), file.recipeName, what);
        },

        async loadFile(file, fileName) {
            const what = `loading the recipe file ${fileName}`;

            await button('Load').click();
            await expectVisible(loadDialog, `${what}, the Load dialog`);
            await loadDialog.getByLabel('Recipe file', { exact: true }).setInputFiles({
                name: fileName,
                mimeType: 'application/json',
                buffer: Buffer.from(JSON.stringify(file)),
            });
            await expectHidden(loadDialog, `${what}, the Load dialog`);
            await expectValue(field('Recipe name'), file.recipeName, what);
            await expectText(page.getByText(`Loaded from ${fileName}`, { exact: true }), `Loaded from ${fileName}`, what);
        },

        async convertToJson() {
            await button('Convert to JSON').click();
        },

        async loseRecipesService() {
            await page.route('**/recipes/validate', route => route.abort('connectionrefused'));
        },

        async goToProblem(path) {
            await problems.getByRole('button', { name: path, exact: true }).click();
        },

        async jsonShows(draft, loadedFile) {
            const what = `showing the JSON of "${draft.recipeName}"`;
            const { recipeId, ...file } = await shownFile(what);

            await expectText(page.locator('#file-name'), loadedFile ?? fileNameFor(draft.recipeName), what);
            expectThat(UUID_V4.test(recipeId), 'a lowercase version 4 UUID as the recipeId', recipeId, what);
            if (draft.recipeId !== undefined) {
                expectEqual(recipeId, draft.recipeId, `${what}, keeping its id`);
            }
            const { recipeId: _, ...expected } = expectedFile(draft);
            expectEqual(file, expected, what);
        },

        async downloads(draft, loadedFile) {
            const what = `downloading "${draft.recipeName}"`;
            const shown = await shownFile(what);

            const [download] = await Promise.all([page.waitForEvent('download'), button('Download').click()]);

            expectEqual(download.suggestedFilename(), loadedFile ?? fileNameFor(draft.recipeName), `${what}, its file name`);
            expectEqual(JSON.parse(await readFile(await download.path(), 'utf8')), shown, `${what}, its content`);
        },

        async copies(draft) {
            const what = `copying the JSON of "${draft.recipeName}"`;
            const shown = await shownFile(what);

            await page.context().grantPermissions(['clipboard-read', 'clipboard-write']);
            await button('Copy').click();

            await expectText(toast, 'JSON copied', what);
            expectEqual(JSON.parse(await page.evaluate(() => navigator.clipboard.readText())), shown, what);
        },

        async saysCopyWasRefused() {
            await page.evaluate(() => {
                navigator.clipboard.writeText = () => Promise.reject(new DOMException('Refused', 'NotAllowedError'));
            });
            await button('Copy').click();

            await expectText(page.locator('.fr-snackbar-queue__toast'), /Unable to copy the JSON/, 'a refused copy');
        },

        async findsNoProblems() {
            await expectText(problems, /No problems found\. The recipe meets the standards\./,
                'checking a recipe that meets every rule');
        },

        async reports(severity, path) {
            const what = `checking a recipe reported as having a problem at ${path}`;
            const label = severity === 'error' ? 'Error:' : 'Warning:';

            await expectVisible(problems.getByRole('listitem').filter({ hasText: `${label} ${path} ` }), what);
        },

        async saysRecipesServiceDidNotAnswer() {
            const what = 'checking a recipe while recipes-service does not answer';

            await expectText(page.locator('#check-error'),
                'Could not check this recipe: recipes-service did not answer.', what);
            await expectThat(await problems.count() === 0, 'no list of problems', 'a list of problems', what);
        },

        async fieldHasFocus(label) {
            await expectVisible(tab('Form'), `going to the ${label} field`);
            await expectFocused(field(label), `going to the ${label} field`);
        },

        async formHolds(draft) {
            await expectValue(field('Recipe name'), draft.recipeName, `the form keeping "${draft.recipeName}"`);
        },
    };
}
