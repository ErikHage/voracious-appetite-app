/**
 * The keywords of the recipe list's summaries, for its filter.
 */

// A recipe can have none, and an older recipes-service doesn't send them
const keywordsOf = recipe => recipe.keywords ?? [];

/**
 * Every keyword and the number of recipes that have it, as
 * `{ keyword, count }`: most used first, then by name.
 */
export function countKeywords(recipes) {
    const counts = new Map();

    recipes.forEach(recipe => new Set(keywordsOf(recipe)).forEach(keyword => {
        counts.set(keyword, (counts.get(keyword) ?? 0) + 1);
    }));

    return [...counts]
        .map(([keyword, count]) => ({ keyword, count }))
        .sort((a, b) => b.count - a.count || a.keyword.localeCompare(b.keyword));
}

/** Whether a recipe has every one of `keywords`. Every recipe does when there are none. */
export function hasEveryKeyword(recipe, keywords) {
    return keywords.every(keyword => keywordsOf(recipe).includes(keyword));
}
