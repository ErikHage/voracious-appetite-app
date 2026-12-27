import { parseDslArgs, required } from '@feral-auth/ts-simple-dsl';

import { alias, outcome, screen } from '../params';
import { createNav } from '../components/nav';

const namesIn = text => text.split(',').map(name => name.trim());

/** The shopping list, in words. A recipe is added on its own page, with `addToShoppingList`. */
export function createShoppingListPage(world, driver) {
    return {
        nav: createNav(world, world.drivers.nav),

        /** Opens the page, on optional `screen: desktop | phone` (default desktop). */
        async open(...args) {
            const params = parseDslArgs(args, { screen: screen() });

            await driver.open(params.screen);
        },

        /** Reloads the page in the browser. No parameters. */
        async reload(...args) {
            parseDslArgs(args, {});

            await driver.reload();
        },

        /**
         * `recipes`, as `soup` or `soup, stew`: the list has every ingredient
         * those pages showed but water, each once and by name, and nothing
         * else. One that only one of them has is there in the amount shown.
         */
        async checkListsIngredientsOf(...args) {
            const params = parseDslArgs(args, { recipes: required() });

            await driver.listsIngredientsOf(namesIn(params.recipes).map(name => world.shoppingFor(name)));
        },

        /** `items`, as `Bread, Milk`: the list has exactly those, in that order. */
        async checkLists(...args) {
            const params = parseDslArgs(args, { items: required() });

            await driver.lists(namesIn(params.items));
        },

        /** `item`, `expect: ticked | not ticked`. */
        async checkItem(...args) {
            const params = parseDslArgs(args, { item: required(), expect: outcome('ticked', 'not ticked') });

            await driver.isTicked(params.item, params.expect === 'ticked');
        },

        /** `item`: types it in and adds it. */
        async addItem(...args) {
            const params = parseDslArgs(args, { item: required() });

            await driver.addItem(params.item);
        },

        /** `item`: ticks it off. */
        async tick(...args) {
            const params = parseDslArgs(args, { item: required() });

            await driver.tick(params.item);
        },

        /** `item`: takes that line off the list. */
        async removeItem(...args) {
            const params = parseDslArgs(args, { item: required() });

            await driver.removeItem(params.item);
        },

        /** `recipe`: takes it, and what only it needs, off the list. */
        async removeRecipe(...args) {
            const params = parseDslArgs(args, { recipe: alias() });

            await driver.removeRecipe(world.recipeNamed(params.recipe));
        },

        /** `recipe`: follows its link. */
        async openRecipe(...args) {
            const params = parseDslArgs(args, { recipe: alias() });

            await driver.openRecipe(world.recipeNamed(params.recipe));
        },

        /** `answer: clear | cancel`: presses Clear list, and answers its question. */
        async clear(...args) {
            const params = parseDslArgs(args, { answer: outcome('clear', 'cancel') });

            await driver.clear(params.answer === 'clear');
        },

        /** Presses Share, which on a computer copies a link. No parameters. */
        async copyLink(...args) {
            parseDslArgs(args, {});

            await driver.copyLink();
        },

        /** Opens the copied link, as someone sent it would. No parameters. */
        async openLink(...args) {
            parseDslArgs(args, {});

            await driver.openLink();
        },

        /** `answer: add | replace | cancel`: the page asks what to do with the shared list, and gets that answer. */
        async answerShared(...args) {
            const params = parseDslArgs(args, { answer: outcome('add', 'replace', 'cancel') });

            await driver.answerShared({ add: 'Add to mine', replace: 'Replace mine', cancel: 'Cancel' }[params.answer]);
        },

        /** The shared list was taken in with no question asked. No parameters. */
        async checkTookInShared(...args) {
            parseDslArgs(args, {});

            await driver.tookInShared();
        },

        /** Presses Copy as text. No parameters. */
        async copyText(...args) {
            parseDslArgs(args, {});

            await driver.copyText();
        },

        /** `items`, as `Bread, Milk`: the copied text has exactly those, in that order. */
        async checkCopiedText(...args) {
            const params = parseDslArgs(args, { items: required() });

            await driver.copiedTextLists(namesIn(params.items));
        },

        /** Nothing is on the list. No parameters. */
        async checkIsEmpty(...args) {
            parseDslArgs(args, {});

            await driver.isEmpty();
        },
    };
}
