import { countValues } from "@/utils/counted-values";

/**
 * The keywords of the recipe list's summaries, for its filter.
 */

// A recipe can have none, and an older recipes-service doesn't send them
const keywordsOf = recipe => recipe.keywords ?? [];

/** Every keyword and the number of recipes that have it, as `countValues` gives them. */
export function countKeywords(recipes) {
    return countValues(recipes.map(keywordsOf));
}

/** Whether a recipe has every one of `keywords`. Every recipe does when there are none. */
export function hasEveryKeyword(recipe, keywords) {
    return keywords.every(keyword => keywordsOf(recipe).includes(keyword));
}
