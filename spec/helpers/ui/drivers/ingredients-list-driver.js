import { expectEach, expectNotEmpty } from './assertions';
import { cardTitled, rowTexts } from './cards';
import { createTicks } from './ticks';

/** The "Ingredients" card on a recipe's page, as Playwright sees it. */
export function createIngredientsListDriver(page) {
    const card = cardTitled(page, 'Ingredients');
    const ticks = createTicks(card.getByRole('checkbox'), card.locator('.name-col label'));

    return {
        async listsIngredients() {
            const what = 'listing the recipe\'s ingredients';

            // Waits for the recipe to load before reading the card
            await expectNotEmpty(card.getByRole('row'), what);
            const rows = await rowTexts(card);

            // A tick box, a quantity, then a name (with any notes after it). A
            // quantity can be blank, where no amount is set, but never 0
            expectEach(rows, row => row.length === 3, 'a tick box, a quantity and a name', what);
            expectEach(rows, ([, quantity]) => !/^0( |$)/.test(quantity), 'without an amount of 0', what);
            expectEach(rows, ([, , name]) => name !== '', 'named', what);
        },

        async tick(position) {
            await ticks.tick(position, `ticking off ingredient ${position}`);
        },

        async areTicked(positions) {
            await ticks.areTicked(positions, 'the ingredients ticked off');
        },

        async clearTicks() {
            await card.getByRole('button', { name: 'Clear ticks', exact: true }).click();
        },
    };
}
