import { createCommandPaletteDriver } from './command-palette-driver';
import { createBreadcrumbsDriver } from './breadcrumbs-driver';
import { createCookModeDriver } from './cook-mode-driver';
import { createCountedPickerDriver } from './counted-picker-driver';
import { createDashboardPageDriver } from './dashboard-page-driver';
import { createIngredientsListDriver } from './ingredients-list-driver';
import { createNavDriver } from './nav-driver';
import { createNutritionInfoDriver } from './nutrition-info-driver';
import { createPreparationStepsDriver } from './preparation-steps-driver';
import { createCopiedTextDriver } from './copied-text-driver';
import { createPrintedSheetDriver } from './printed-sheet-driver';
import { createRecipeDetailsPageDriver } from './recipe-details-page-driver';
import { createRecipeEditorPageDriver } from './recipe-editor-page-driver';
import { createRecipeSearchDriver } from './recipe-search-driver';
import { createRecipesPageDriver } from './recipes-page-driver';
import { createSharedLinkDriver } from './shared-link-driver';
import { createTimeAndYieldDriver } from './time-and-yield-driver';
import { createShoppingListPageDriver } from './shopping-list-page-driver';
import { createTimersDriver } from './timers-driver';
import { createWhatCanIMakePageDriver } from './what-can-i-make-page-driver';

/** Builds each driver once per test, over Playwright's `page`. */
export function createDrivers(page) {
    return {
        commandPalette: createCommandPaletteDriver(page),
        breadcrumbs: createBreadcrumbsDriver(page),
        cookMode: createCookModeDriver(page),
        dashboardPage: createDashboardPageDriver(page),
        ingredientPicker: createCountedPickerDriver(page, 'Ingredients'),
        ingredientsList: createIngredientsListDriver(page),
        nav: createNavDriver(page),
        nutritionInfo: createNutritionInfoDriver(page),
        preparationSteps: createPreparationStepsDriver(page),
        copiedText: createCopiedTextDriver(page),
        printedSheet: createPrintedSheetDriver(page),
        recipeDetailsPage: createRecipeDetailsPageDriver(page),
        recipeEditorPage: createRecipeEditorPageDriver(page),
        recipesPage: createRecipesPageDriver(page),
        recipeKeywords: createCountedPickerDriver(page, 'Keywords'),
        recipeSearch: createRecipeSearchDriver(page),
        sharedLink: createSharedLinkDriver(page),
        timeAndYield: createTimeAndYieldDriver(page),
        shoppingListPage: createShoppingListPageDriver(page),
        timers: createTimersDriver(page),
        whatCanIMakePage: createWhatCanIMakePageDriver(page),
    };
}
