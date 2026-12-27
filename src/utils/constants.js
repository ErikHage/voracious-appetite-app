export const assetBasePath = import.meta.env.VITE_ASSET_BASE_PATH;

export const recipeServiceBaseUrl = {
    v0: import.meta.env.VITE_RECIPE_SERVICE_V0_BASE_URL,
};

export const recipeFilterStorageKey = 'voracious-appetite.recipeFilter';

export const recipeDraftStorageKey = 'voracious-appetite.recipeDraft';

// One entry per recipe: this, a dot, and the recipe's id
export const recipeTicksStorageKey = 'voracious-appetite.recipeTicks';

// 'true' when the printed sheet is to have the nutrition
export const printNutritionStorageKey = 'voracious-appetite.printNutrition';

// The ids of the recipes with a heart, and of the last ones viewed
export const favouritesStorageKey = 'voracious-appetite.favourites';
export const recentlyViewedStorageKey = 'voracious-appetite.recentlyViewed';

// The keywords the recipe list is narrowed to, as a JSON list
export const keywordFilterStorageKey = 'voracious-appetite.keywordFilter';

// The ingredients chosen on "What can I make?", as a JSON list
export const pickedIngredientsStorageKey = 'voracious-appetite.pickedIngredients';

// The shopping list, as the store keeps it
export const shoppingListStorageKey = 'voracious-appetite.shoppingList';

// 'true' when the recipe list shows only the favourites
export const favouritesOnlyStorageKey = 'voracious-appetite.favouritesOnly';

// The id of the recipe that "Surprise me" opened last
export const lastSurpriseStorageKey = 'voracious-appetite.lastSurprise';
