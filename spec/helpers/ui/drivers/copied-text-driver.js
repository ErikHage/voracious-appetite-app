import { expectEach, expectEqual, expectText, expectThat } from './assertions';

/**
 * A recipe copied as text, as Playwright sees it: the button, the app's
 * message, and the browser's clipboard. Headless Chromium keeps a clipboard of
 * its own, so a run doesn't touch the computer's.
 */
export function createCopiedTextDriver(page) {
    const toast = page.locator('.fr-snackbar-queue__toast').getByRole('status');

    /** The clipboard's text as `{ name, facts, ingredients, steps, ending }`, each but the name a list of lines. */
    async function readCopy(what) {
        const text = await page.evaluate(() => navigator.clipboard.readText());
        // Windows may give its own line ends back
        const [about = '', ingredients = '', steps = '', ...rest] = text.replaceAll('\r\n', '\n').split('\n\n');
        const [name, ...facts] = about.split('\n');
        const [ingredientsTitle, ...ingredientLines] = ingredients.split('\n');
        const [stepsTitle, ...stepLines] = steps.split('\n');

        expectEqual([ingredientsTitle, stepsTitle], ['Ingredients', 'Steps'], `${what}: the titles in it`);
        return { name, facts, ingredients: ingredientLines, steps: stepLines, ending: rest.join('\n').split('\n') };
    }

    async function holds(recipe, hasNutrition) {
        const what = `copying recipe "${recipe.name}" as text`;
        const { name, ingredients, steps, ending } = await readCopy(what);

        expectEqual(name, recipe.name, what);
        expectThat(ingredients.length > 0, 'ingredients in it', 'none', what);
        expectEach(ingredients, line => /^- \S/.test(line), 'a dash and an ingredient', what);
        expectThat(steps.length > 0, 'steps in it', 'none', what);
        expectEach(steps.map((line, index) => line.startsWith(`${index + 1}. `)), Boolean, 'numbered in order', what);
        expectThat(ending.some(line => line.startsWith('Nutrition per serving')) === hasNutrition,
            `${hasNutrition ? 'a' : 'no'} line of nutrition`, JSON.stringify(ending), what);
    }

    return {
        async copy() {
            await page.context().grantPermissions(['clipboard-read', 'clipboard-write']);
            await page.getByRole('main').getByRole('button', { name: 'Copy as text', exact: true }).click();
            await expectText(toast, 'Recipe copied', 'copying the recipe as text');
        },

        async holdsWithNutrition(recipe) {
            await holds(recipe, true);
        },

        async holdsWithoutNutrition(recipe) {
            await holds(recipe, false);
        },

        /** `unscaledYield` is `{ value, kind }`; `scaledSteps` the texts the service sent at `scale`. */
        async holdsScaled(recipe, scale, { unscaledYield, scaledSteps }) {
            const what = `copying recipe "${recipe.name}" as text at ${scale}`;
            const value = Math.round(unscaledYield.value * scale * 100) / 100;
            const { name, facts, steps } = await readCopy(what);

            expectEqual(name, recipe.name, what);
            expectEqual(facts.slice(-2), [`Yield: ${value} ${unscaledYield.kind}`, `Scale: ${scale}×`], what);
            expectEqual(steps, scaledSteps.map((text, index) => `${index + 1}. ${text}`), `${what}: its steps`);
        },
    };
}
