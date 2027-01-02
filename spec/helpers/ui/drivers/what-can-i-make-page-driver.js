import { expectTexts, expectThat, expectUrl, expectVisible } from './assertions';
import { openOn, urlOf } from './screens';
import { recipesServiceUrl } from '../setup/config';

// The app's rules, re-stated rather than imported from src/, so a change to
// them breaks a test instead of silently agreeing with it
const basics = [
    'Salt', 'Kosher Salt', 'Sea Salt', 'Fine Sea Salt', 'Coarse Salt', 'Coarse Sea Salt', 'Black Pepper', 'Water',
];
const neededBy = recipe => recipe.ingredientNames.filter(name => !basics.includes(name));

const byName = (a, b) => a.localeCompare(b);

/**
 * The "What can I make?" page, as Playwright sees it. The data is live, so
 * what it should say is worked out from the list recipes-service sent.
 */
export function createWhatCanIMakePageDriver(page) {
    const heading = page.getByRole('heading', { name: 'What can I make?', level: 1 });
    const links = page.getByRole('list', { name: 'Recipes that use what you chose', exact: true }).getByRole('link');

    let summaries = [];

    return {
        async open(screen) {
            const answered = page.waitForResponse(`${recipesServiceUrl}/recipes`);

            await openOn(page, screen, 'what-can-i-make');
            summaries = await (await answered).json();
            await expectVisible(heading, 'opening "What can I make?"');
        },

        async isShown() {
            const what = 'showing "What can I make?"';

            await expectUrl(page, urlOf('what-can-i-make'), what);
            await expectVisible(heading, what);
        },

        /** Every ingredient but the basics as `{ value, count }`: most used first, then by name. */
        ingredientsMostUsedFirst() {
            const all = summaries.flatMap(neededBy);

            return [...new Set(all)]
                .map(value => ({ value, count: all.filter(other => other === value).length }))
                .sort((a, b) => b.count - a.count || byName(a.value, b.value));
        },

        /** All that one recipe needs, without the optional ingredients it has. */
        allButOptional() {
            const recipe = summaries.find(({ optionalIngredientNames }) => optionalIngredientNames.length > 0);

            expectThat(recipe !== undefined, 'a recipe with an optional ingredient', 'none', 'choosing ingredients');
            return neededBy(recipe).filter(name => !recipe.optionalIngredientNames.includes(name));
        },

        /** Every recipe that uses one of `names`, the best first, each saying what it uses and needs. */
        async ranksRecipesFor(names) {
            const what = `listing what to make with ${names.join(', ')}`;
            const expected = summaries
                .map(recipe => {
                    const needed = neededBy(recipe);
                    const uses = needed.filter(name => names.includes(name)).length;
                    const needs = needed.filter(name => !names.includes(name)
                        && !recipe.optionalIngredientNames.includes(name)).length;
                    return { name: recipe.recipeName, uses, needs };
                })
                .filter(({ uses }) => uses > 0)
                .sort((a, b) => b.uses - a.uses || a.needs - b.needs || byName(a.name, b.name));

            expectThat(expected.length > 1, 'several recipes to rank', `${expected.length}`, what);
            await expectTexts(links, expected.map(({ name, uses, needs }) =>
                `${name}Uses ${uses} of ${names.length}, needs ${needs > 0 ? `${needs} more` : 'nothing else'}`), what);
        },

        /** Opens the first recipe listed, and returns it as `{ name }`. */
        async openBest() {
            const text = await links.first().textContent();

            await links.first().click();

            return { name: text.trim().replace(/Uses \d+ of \d+, needs .*$/, '').trim() };
        },
    };
}
