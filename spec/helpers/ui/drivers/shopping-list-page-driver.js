import { expectChecked, expectEqual, expectHidden, expectNotEmpty, expectText, expectTexts, expectThat, expectUrl, expectVisible } from './assertions';
import { cardTitled } from './cards';
import { openOn, urlOf } from './screens';

const byName = (a, b) => a.localeCompare(b);

// '0.67 cups' or '2/3 cups' or '1 1/2 cups' as `{ value, unit }`
function parseAmount(text) {
    const [, whole = '0', top = '0', bottom = '1', unit] = text.match(/^(?:(\d*\.?\d+)(?![/\d]))? ?(?:(\d+)\/(\d+))? ?(.*)$/);

    return { value: Number(whole) + Number(top) / Number(bottom), unit };
}

/** The shopping list's page, as Playwright sees it. */
export function createShoppingListPageDriver(page) {
    const heading = page.getByRole('heading', { name: 'Shopping list', level: 1 });
    const items = cardTitled(page, 'Items');
    const rows = items.getByRole('table', { name: 'Items', exact: true }).getByRole('row');
    const names = rows.locator('label > :first-child');
    const newItem = items.getByRole('textbox', { name: 'Add an item', exact: true });
    const recipes = cardTitled(page, 'Recipes');
    const empty = items.getByText('Nothing on the list yet');

    const toast = page.locator('.fr-snackbar-queue__toast').getByRole('status');
    const question = page.getByRole('dialog').filter({ hasText: 'Use the shared list?' });
    const readClipboard = () => page.evaluate(() => navigator.clipboard.readText());

    async function press(name, said, what) {
        await page.context().grantPermissions(['clipboard-read', 'clipboard-write']);
        await page.getByRole('main').getByRole('button', { name, exact: true }).click();
        await expectText(toast.last(), said, what);
    }

    const rowOf = name => rows.filter({ has: page.getByText(name, { exact: true }) });

    return {
        async open(screen) {
            await openOn(page, screen, 'shopping-list');
            await expectVisible(heading, 'opening the shopping list');
        },

        async reload() {
            await page.reload();
            await expectVisible(heading, 'reloading the shopping list');
        },

        /**
         * The list has the ingredients of `added` (one list of `{ name, amount }`
         * per recipe), each once, by name, and nothing else. Water is left out.
         * An ingredient that was there only once has the amount its recipe
         * showed, or none for 0.
         */
        async listsIngredientsOf(added) {
            const what = 'listing the ingredients of the recipes added';
            const wanted = added.flat().filter(({ name }) => name !== 'Water');
            const expected = [...new Set(wanted.map(({ name }) => name))].sort(byName);

            await expectTexts(names, expected, what);

            const once = wanted.filter(({ name }) => wanted.filter(other => other.name === name).length === 1);
            expectThat(once.length > 0, 'an ingredient that is there only once, to compare amounts', 'none', what);
            for (const { name, amount } of once) {
                const text = (await rowOf(name).locator('label').textContent())
                    .replace(/\s+/g, ' ').trim().replace(/ optional$/, '');
                const shown = parseAmount(text.slice(name.length).replace(/^: /, ''));
                const wantedAmount = parseAmount(amount);
                const isSame = Math.abs(shown.value - wantedAmount.value) <= 0.03
                    && (wantedAmount.value === 0 || shown.unit === wantedAmount.unit);

                expectThat(isSame, `${name} to have the amount "${amount}"`, `"${text}"`, what);
            }
        },

        /** Exactly these lines, in this order. */
        async lists(expected) {
            await expectTexts(names, expected, `listing ${expected.join(', ')}`);
        },

        async isTicked(name, ticked) {
            await expectChecked(rowOf(name).getByRole('checkbox'), ticked, `"${name}" on the shopping list`);
        },

        async addItem(name) {
            await newItem.fill(name);
            await newItem.press('Enter');
            await expectText(rowOf(name).locator('label > :first-child'), name, `adding "${name}" to the shopping list`);
        },

        /** By its text, which is the larger target. */
        async tick(name) {
            await rowOf(name).locator('label').click();
            await expectChecked(rowOf(name).getByRole('checkbox'), true, `ticking "${name}" off the shopping list`);
        },

        async removeItem(name) {
            await items.getByRole('button', { name: `Remove ${name}`, exact: true }).click();
            await expectHidden(rowOf(name), `removing "${name}" from the shopping list`);
        },

        async removeRecipe(recipe) {
            const link = recipes.getByRole('link', { name: recipe.name, exact: true });
            const what = `removing recipe "${recipe.name}" from the shopping list`;

            await expectVisible(link, what);
            await recipes.getByRole('button', { name: `Remove ${recipe.name}`, exact: true }).click();
            await expectHidden(link, what);
        },

        async openRecipe(recipe) {
            await recipes.getByRole('link', { name: recipe.name, exact: true }).click();
        },

        /** Asks to clear the list, and answers the question. */
        async clear(isSure) {
            const what = `${isSure ? 'clearing' : 'not clearing'} the shopping list`;
            const question = page.getByRole('dialog').filter({ hasText: 'Clear the shopping list?' });

            await expectNotEmpty(rows, what);
            await page.getByRole('button', { name: 'Clear list', exact: true }).click();
            await expectVisible(question, what);
            await question.getByRole('button', { name: isSure ? 'Clear' : 'Cancel', exact: true }).click();
            await expectHidden(question, what);
        },

        async copyLink() {
            await press('Share', 'Link copied', 'sharing the shopping list');
        },

        async copyText() {
            await press('Copy as text', 'List copied', 'copying the shopping list as text');
        },

        /** The clipboard holds a title and then exactly these lines. */
        async copiedTextLists(expected) {
            // Windows may give its own line ends back
            const lines = (await readClipboard()).replaceAll('\r\n', '\n').split('\n');

            expectEqual(lines, ['Shopping list', ...expected.map(name => `- ${name}`)], 'the shopping list copied as text');
        },

        async openLink() {
            const link = await readClipboard();

            expectThat(link.startsWith(`${urlOf('shopping-list')}?`), 'the address of a shopping list in the app', `"${link}"`, 'opening the shared list');
            await page.goto(link);
        },

        async answerShared(button) {
            const what = `answering "${button}" to the shared list`;

            await expectVisible(question, what);
            await question.getByRole('button', { name: button, exact: true }).click();
            await expectHidden(question, what);
        },

        /** It was taken in without a question, and is out of the address. */
        async tookInShared() {
            const what = 'taking in a shared list';

            await expectText(toast.last(), 'Shared list added', what);
            await expectHidden(question, what);
            await expectUrl(page, urlOf('shopping-list'), what);
        },

        async isEmpty() {
            const what = 'showing an empty shopping list';

            await expectVisible(empty, what);
            await expectHidden(rows, what);
            await expectHidden(recipes, what);
        },
    };
}
