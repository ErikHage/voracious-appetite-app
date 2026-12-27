import {
    expectChecked,
    expectCount,
    expectNotEmpty,
    expectNotText,
    expectSorted,
    expectText,
    expectTexts,
    expectThat,
    expectUrl,
    expectVisible,
} from './assertions';
import { openOn, urlOf } from './screens';
import { recipesServiceUrl } from '../setup/config';

// The app's sort rule, re-stated rather than imported from src/, so a change
// to it breaks this test instead of silently agreeing with it
const byName = (a, b) => a.localeCompare(b);

// So is its rule for a recipe to have the keywords chosen
const hasEvery = (keywords, recipe) => keywords.every(keyword => recipe.keywords.includes(keyword));

/**
 * The recipe list page, as Playwright sees it. Owns the locators and every
 * assertion about this page.
 *
 * The data is live, so expectations are about shape and invariants, or about
 * a recipe this test chose from the list, never about a particular recipe.
 */
export function createRecipesPageDriver(page) {
    const heading = page.getByRole('heading', { name: 'Recipes', level: 1 });
    // Each recipe is a row that opens it. The table's other rows, the
    // skeleton while it loads and the one that says there are none, are not
    // recipes, so only the rows of FrTable's own tbody count
    const table = page.getByRole('table', { name: 'Recipes', exact: true });
    const recipeRows = table.getByRole('row')
        .and(page.locator('#page-rows-tbody > tr:not(.fr-table__empty)'));
    const recipeRow = name => table.getByRole('row', { name, exact: true });
    const favouritesOnly = page.getByRole('checkbox', { name: 'Favourites only', exact: true });
    const counter = page.getByText(/^Showing \d+ of \d+ recipes$/);

    // The list as recipes-service sent it when the page was opened
    let summaries = [];

    // Others share some of its keywords but not all, so a list of the recipes
    // with any of them is longer than one of those with every one
    const hasSeveralKeywords = ({ keywords }) => keywords.length > 1
        && summaries.some(other => keywords.some(keyword => other.keywords.includes(keyword)) && !hasEvery(keywords, other));

    async function listedNames(what) {
        // Waits for the recipes to load before reading them
        await expectNotEmpty(recipeRows, what);
        return (await recipeRows.allTextContents()).map(name => name.trim());
    }

    // `Showing M of N recipes`, as numbers
    async function counted() {
        const [, shown, total] = (await counter.textContent()).match(/^Showing (\d+) of (\d+)/);
        return { shown: Number(shown), total: Number(total) };
    }

    async function listIsEmpty(what) {
        await expectCount(recipeRows, 0, what);
        await expectText(counter, /^Showing 0 of [1-9]\d* recipes$/, what);
    }

    return {
        async open(screen) {
            const answered = page.waitForResponse(`${recipesServiceUrl}/recipes`);

            await openOn(page, screen, 'recipes');
            summaries = await (await answered).json();
            await expectVisible(heading, 'opening the recipes page');
        },

        async isShown() {
            const what = 'showing the recipes page';

            await expectUrl(page, urlOf('recipes'), what);
            await expectVisible(heading, what);
        },

        async openRecipe(recipe) {
            await recipeRow(recipe.name).click();
        },

        async showFavouritesOnly() {
            await favouritesOnly.click();
        },

        async listsOnlyFavourite(recipe) {
            const what = `listing recipe "${recipe.name}" as the only favourite`;

            await expectChecked(favouritesOnly, true, what);
            await expectTexts(recipeRows, [recipe.name], what);
            await expectText(counter, /^Showing 1 of \d+ recipes$/, what);
        },

        async hasNoFavourites() {
            const what = 'listing favourites when there are none';

            await listIsEmpty(what);
            await expectVisible(table.getByText(/^No favourites yet/), what);
        },

        /** Returns `{ name, keywords }` for the first listed recipe that fits, and is none of `except`. */
        async chooseRecipe({ severalWords, severalKeywords, except }) {
            const what = `choosing a recipe${severalWords ? ' with several words in its name' : ''}${severalKeywords ? ' with several keywords' : ''}`;
            const chosen = (await listedNames(what))
                .filter(listed => !except.some(({ name }) => name === listed))
                .filter(listed => !severalWords || listed.includes(' '))
                .map(listed => summaries.find(({ recipeName }) => recipeName === listed))
                .find(recipe => !severalKeywords || hasSeveralKeywords(recipe));

            expectThat(chosen !== undefined, 'a recipe in the list that fits', 'none did', what);

            return { name: chosen.recipeName, keywords: chosen.keywords };
        },

        /** Every keyword as `{ keyword, count }`, by the app's rule: most used first, then by name. */
        keywordsMostUsedFirst() {
            const all = summaries.flatMap(({ keywords }) => [...new Set(keywords)]);

            return [...new Set(all)]
                .map(keyword => ({ keyword, count: all.filter(other => other === keyword).length }))
                .sort((a, b) => b.count - a.count || byName(a.keyword, b.keyword));
        },

        async listsOnlyRecipesWithKeywords(keywords) {
            const what = `listing the recipes with the keywords ${keywords.join(', ')}`;
            const expected = summaries.filter(recipe => hasEvery(keywords, recipe))
                .map(({ recipeName }) => recipeName)
                .sort(byName);

            await expectTexts(recipeRows, expected, what);
            await expectText(counter, `Showing ${expected.length} of ${summaries.length} recipes`, what);
        },

        async listsEveryRecipeByName() {
            const what = 'listing every recipe on the recipes page';
            const names = await listedNames(what);

            expectSorted(names, byName, what);
            // The total comes from the store, so a mismatch means rows are missing
            await expectText(counter, `Showing ${names.length} of ${names.length} recipes`, what);
        },

        async searchFound(recipe) {
            const what = `searching for recipe "${recipe.name}"`;

            const { total } = await counted();

            // Retries until the filtered list has rendered, so nothing below
            // reads the full list. Since M can't exceed N, it also proves the
            // search narrowed the list
            await expectNotText(counter, `Showing ${total} of ${total} recipes`, what);
            await expectVisible(recipeRow(recipe.name), what);

            const { shown } = await counted();

            await expectCount(recipeRows, shown, what);
        },

        async searchFoundNothing() {
            await listIsEmpty('searching for something no recipe has');
        },
    };
}
