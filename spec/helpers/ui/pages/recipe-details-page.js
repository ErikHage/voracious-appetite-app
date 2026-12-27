import { parseDslArgs } from '@feral-auth/ts-simple-dsl';

import { alias, iconButton, scaleFactor } from '../params';
import { createCommandPalette } from '../components/command-palette';
import { createBreadcrumbs } from '../components/breadcrumbs';
import { createCopiedText } from '../components/copied-text';
import { createCookMode } from '../components/cook-mode';
import { createNav } from '../components/nav';
import { createIngredientsList } from '../components/ingredients-list';
import { createNutritionInfo } from '../components/nutrition-info';
import { createPreparationSteps } from '../components/preparation-steps';
import { createPrintedSheet } from '../components/printed-sheet';
import { createSharedLink } from '../components/shared-link';
import { createTimeAndYield } from '../components/time-and-yield';
import { createTimers } from '../components/timers';

/**
 * A recipe's own page, in words. There is no `open` for a real recipe: a
 * spec reaches one from the list with `recipesPage.openRecipe('recipe: ...')`,
 * since it knows a recipe only by the name it was listed under. Each card on
 * the page is a component, exposed as a property.
 */
export function createRecipeDetailsPage(world, driver) {
    const { drivers } = world;

    return {
        nav: createNav(world, drivers.nav),
        breadcrumbs: createBreadcrumbs(world, drivers.breadcrumbs),
        palette: createCommandPalette(world, drivers.commandPalette),
        timeAndYield: createTimeAndYield(world, drivers.timeAndYield),
        nutrition: createNutritionInfo(world, drivers.nutritionInfo),
        ingredients: createIngredientsList(world, drivers.ingredientsList),
        steps: createPreparationSteps(world, drivers.preparationSteps),
        cookMode: createCookMode(world, drivers.cookMode),
        copiedText: createCopiedText(world, drivers.copiedText),
        sheet: createPrintedSheet(world, drivers.printedSheet),
        sharedLink: createSharedLink(world, drivers.sharedLink),
        timers: createTimers(world, drivers.timers),

        /** `recipe`: the page shows that recipe. */
        async checkShows(...args) {
            const params = parseDslArgs(args, { recipe: alias() });

            await driver.shows(world.recipeNamed(params.recipe));
        },

        /** `recipe`: the window, and so the browser tab, is titled after it. */
        async checkTitlesWindowAfter(...args) {
            const params = parseDslArgs(args, { recipe: alias() });

            await driver.titlesWindowAfter(world.recipeNamed(params.recipe));
        },

        /** Opens the page for a recipe id the service doesn't have. No parameters. */
        async openUnknownRecipe(...args) {
            parseDslArgs(args, {});

            await driver.openUnknownRecipe();
        },

        /** The page says the recipe wasn't found. No parameters. */
        async checkReportsRecipeNotFound(...args) {
            parseDslArgs(args, {});

            await driver.reportsRecipeNotFound();
        },

        /**
         * `recipe`, `by` (1, 2 or 3): scales the shown recipe with the
         * page's "Scale" select, which must be at another scale.
         */
        async scale(...args) {
            const params = parseDslArgs(args, { recipe: alias(), by: scaleFactor() });

            world.noteScaling(params.recipe,
                await driver.scaleBy(world.recipeNamed(params.recipe), Number(params.by)));
        },

        /** `recipe`, `by` (1, 2 or 3): the page shows the recipe at that scale. */
        async checkScaled(...args) {
            const params = parseDslArgs(args, { recipe: alias(), by: scaleFactor() });

            await driver.showsScaled(world.recipeNamed(params.recipe), Number(params.by),
                world.scalingOf(params.recipe).unscaledYield);
        },

        /** Presses the empty heart, and sees it filled. No parameters. */
        async addToFavourites(...args) {
            parseDslArgs(args, {});

            await driver.addToFavourites();
        },

        /** Presses the filled heart, and sees it empty. No parameters. */
        async removeFromFavourites(...args) {
            parseDslArgs(args, {});

            await driver.removeFromFavourites();
        },

        /** `recipe`: puts the shown recipe's ingredients, at the scale shown, on the shopping list. */
        async addToShoppingList(...args) {
            const params = parseDslArgs(args, { recipe: alias() });

            world.noteShopping(params.recipe,
                await driver.addToShoppingList(world.recipeNamed(params.recipe)));
        },

        /** `button` (Share | Print | Copy as text): pointing at that icon shows its name. */
        async checkNamesIcon(...args) {
            const params = parseDslArgs(args, { button: iconButton() });

            await driver.namesIcon(params.button);
        },

        /** Presses the browser's back button. No parameters. */
        async goBack(...args) {
            parseDslArgs(args, {});

            await driver.goBack();
        },

        /** Reloads the page in the browser. No parameters. */
        async reload(...args) {
            parseDslArgs(args, {});

            await driver.reload();
        },
    };
}
