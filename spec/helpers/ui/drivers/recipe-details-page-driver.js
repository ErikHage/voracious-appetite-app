import { randomBytes } from 'node:crypto';

import { expectHidden, expectNotEmpty, expectText, expectThat, expectTitle, expectUrl, expectVisible } from './assertions';
import { cardTitled } from './cards';
import { openOn, urlOf } from './screens';
import { recipesServiceUrl } from '../setup/config';

const escapeForRegExp = text => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Prefixed so it's recognisable in the service's logs, and suffixed so it
// can't collide with a real id
const unknownRecipeId = () => `ui-no-such-recipe-${randomBytes(3).toString('hex')}`;

/**
 * A recipe's own page, as Playwright sees it. It is reached from the list,
 * since a spec knows a recipe only by the name it was listed under, or by an
 * id made up to not exist.
 */
export function createRecipeDetailsPageDriver(page) {
    const main = page.getByRole('main');
    // Shown once the recipe has loaded; a skeleton stands in until then
    const heading = main.getByRole('heading', { level: 1 });
    // The skeleton announces itself as a status named "Loading"
    const loading = main.getByRole('status', { name: 'Loading', exact: true });
    const notFound = main.getByRole('alert').filter({ hasText: 'Recipe not found' });
    // `recipes/<id>`, where the id is whatever the service gave the recipe
    const detailsUrl = new RegExp(`^${escapeForRegExp(urlOf('recipes/'))}[^/]+$`);
    // Vuetify gives a select two comboboxes: the field, which takes the
    // click, and the input inside it, which alone carries the label
    const scaleSelect = main.getByRole('combobox')
        .filter({ has: page.getByRole('combobox', { name: 'Scale', exact: true }) });
    const yieldCell = cardTitled(page, 'Time and Yield').getByRole('row')
        .filter({ hasText: /^\s*Yield/ }).locator('td');

    // One button, named for what a press does
    const emptyHeart = main.getByRole('button', { name: 'Add to favourites', exact: true });
    const filledHeart = main.getByRole('button', { name: 'Remove from favourites', exact: true });

    const steps = cardTitled(page, 'Steps').locator('ol > li');

    // The yield as `{ value, kind }`, read once the card shows it
    async function shownYield(what) {
        await expectVisible(yieldCell, what);
        const text = (await yieldCell.textContent()).trim();
        const [, value, kind] = text.match(/^(\S+) (.+)$/) ?? [];

        expectThat(Number.isFinite(Number(value)), 'a numeric yield, to compare with the scaled one', `"${text}"`, what);

        return { value: Number(value), kind };
    }

    return {
        async shows(recipe) {
            const what = `showing recipe "${recipe.name}"`;

            await expectUrl(page, detailsUrl, what);
            await expectText(heading, recipe.name, what);
        },

        /** The window is titled `<recipe> - <app>`, as a browser tab shows it. */
        async titlesWindowAfter(recipe) {
            await expectTitle(page, `${recipe.name} - Voracious Appetite`, `titling the window after recipe "${recipe.name}"`);
        },

        /**
         * Opens the page for an id the service doesn't have, and returns once
         * the app has handled the 404, so a check that follows sees whatever
         * the app does about it rather than a page still loading.
         */
        async openUnknownRecipe() {
            const id = unknownRecipeId();
            const what = `opening recipe "${id}", which doesn't exist`;
            // The service's URL exactly: the page's own URL ends in /recipes/<id> too
            const answered = page.waitForResponse(`${recipesServiceUrl}/recipes/${id}`);
            // The app logs the failure as it handles it, just before showing
            // anything about it
            const handled = page.waitForEvent('console', {
                predicate: message => message.type() === 'error' && message.text().includes('ApiError'),
                timeout: 10_000,
            });

            await openOn(page, 'desktop', `recipes/${id}`);

            // The control: the service really did say "not found", so what
            // follows is the app's handling of that, not of some other failure
            const status = (await answered).status();
            expectThat(status === 404, 'recipes-service to answer 404', `it answered ${status}`, what);
            await handled;
        },

        async reportsRecipeNotFound() {
            const what = 'showing a recipe that doesn\'t exist';

            await expectVisible(notFound, what);

            // Read once, not with a retrying assertion, which would pass as
            // soon as something that shouldn't be there went away.
            // openUnknownRecipe waited until the app had handled the 404, so
            // the page has settled
            expectThat(await loading.count() === 0, 'no "Loading" skeleton', 'it is still shown', what);
            expectThat(await heading.count() === 0, 'no recipe heading', 'a heading', what);
        },

        /** The button shows no text of its own, and a tooltip with its name while the mouse is on it. */
        async namesIcon(name) {
            const what = `pointing at the ${name} button`;
            const button = main.getByRole('button', { name, exact: true });
            // On <body>, not in the page's main part. Its text, as the element
            // with the role fills the page even while the tooltip is shut
            const tooltip = page.getByRole('tooltip').getByText(name, { exact: true });

            await expectText(button, '', what);
            await expectHidden(tooltip, `${what}: the tooltip, before`);
            await button.hover();
            await expectVisible(tooltip, what);
        },

        async addToFavourites() {
            await emptyHeart.click();
            await expectVisible(filledHeart, 'adding the recipe to the favourites');
        },

        async removeFromFavourites() {
            await filledHeart.click();
            await expectVisible(emptyHeart, 'removing the recipe from the favourites');
        },

        /**
         * Adds the shown recipe to the shopping list. Returns what the card
         * shows, which should be on it: `{ name, amount }`, as in
         * `{ name: 'Butter', amount: '0.67 cups' }`.
         */
        async addToShoppingList(recipe) {
            const what = `adding recipe "${recipe.name}" to the shopping list`;
            const card = cardTitled(page, 'Ingredients');
            const names = card.locator('.name-col label');

            await expectText(heading, recipe.name, what);
            await expectNotEmpty(names, what);
            const amounts = await card.locator('.quantity-col').allTextContents();
            // The label's own text: any notes are in an element inside it
            const ingredients = (await names.evaluateAll(labels => labels.map(label =>
                [...label.childNodes].filter(node => node.nodeType === Node.TEXT_NODE).map(node => node.textContent).join(''))))
                .map((name, index) => ({ name: name.trim(), amount: amounts[index].replace(/\s+/g, ' ').trim() }));

            await card.getByRole('button', { name: 'Add to shopping list', exact: true }).click();
            await expectVisible(page.getByText('Added to the shopping list', { exact: true }).last(), what);

            return ingredients;
        },

        async goBack() {
            await page.goBack();
        },

        async reload() {
            await page.reload();
        },

        /**
         * Scales the shown recipe `by` 1, 2 or 3 with the page's own select,
         * which must be at another scale, and returns once the service answered. Returns what later
         * checks compare against: `unscaledYield`, the yield shown before, as
         * `{ value, kind }`, and `scaledSteps`, the step texts it answered.
         */
        async scaleBy(recipe, by) {
            const what = `scaling recipe "${recipe.name}" by ${by}`;

            await expectText(heading, recipe.name, what);
            const unscaledYield = await shownYield(what);
            await expectNotEmpty(steps, what);
            const unscaledSteps = (await steps.allTextContents()).map(text => text.trim());
            const id = new URL(page.url()).pathname.split('/').pop();
            // The service's URL exactly, with the scale the app must send
            const scaledUrl = `${recipesServiceUrl}/recipes/${id}?scale=${by}`;
            const answered = page.waitForResponse(scaledUrl, { timeout: 10_000 }).catch(() => null);

            await scaleSelect.click();
            await page.getByRole('option', { name: String(by), exact: true }).click();

            const response = await answered;
            expectThat(response !== null, `the app to call ${scaledUrl}`, 'no such call in 10 seconds', what);
            expectThat(response.status() === 200, 'recipes-service to answer 200', `it answered ${response.status()}`, what);

            const scaledSteps = (await response.json()).steps.map(({ text }) => text);
            // The control: with the same texts at every scale, a page that
            // still showed the old ones would pass the checks that follow
            expectThat(by === 1 || scaledSteps.join('\n') !== unscaledSteps.join('\n'),
                'recipes-service to answer other step amounts than those shown', 'the same texts', what);

            return { unscaledYield, scaledSteps };
        },

        /**
         * The yield shown is `before` multiplied `by` the scale, in the same
         * unit. recipes-service multiplies the yield and never converts it,
         * and rounds to 2 decimal places.
         */
        async showsScaled(recipe, by, before) {
            const what = `showing recipe "${recipe.name}" scaled by ${by}`;
            const value = Math.round(before.value * by * 100) / 100;

            await expectText(heading, recipe.name, what);
            await expectText(yieldCell, `${value} ${before.kind}`, what);
        },
    };
}
