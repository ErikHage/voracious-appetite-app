export const assetBasePath = import.meta.env.VITE_ASSET_BASE_PATH;

export const recipeServiceBaseUrl = {
    v0: import.meta.env.VITE_RECIPE_SERVICE_V0_BASE_URL,
};

export const recipeFilterStorageKey = 'voracious-appetite.recipeFilter';

export const recipeDraftStorageKey = 'voracious-appetite.recipeDraft';

// One entry per recipe: this, a dot, and the recipe's id
export const recipeTicksStorageKey = 'voracious-appetite.recipeTicks';

// The id of the recipe that "Surprise me" opened last
export const lastSurpriseStorageKey = 'voracious-appetite.lastSurprise';
