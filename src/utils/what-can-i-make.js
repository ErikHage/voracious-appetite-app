import { countValues } from "@/utils/counted-values";

/**
 * What to make with the ingredients someone has, from the recipe list's
 * summaries. Names match exactly: `Butter` is not `Unsalted Butter`.
 */

// Every kitchen has these, so they are never missing, and there is no point
// in picking them. Names as my-recipes writes them
const basics = new Set([
    'Salt',
    'Kosher Salt',
    'Sea Salt',
    'Fine Sea Salt',
    'Coarse Salt',
    'Coarse Sea Salt',
    'Black Pepper',
    'Water',
]);

// An older recipes-service doesn't send the names
const ingredientsOf = recipe => (recipe.ingredientNames ?? []).filter(name => !basics.has(name));

/** Every ingredient there is to pick, and the number of recipes that use it, as `countValues` gives them. */
export function countIngredients(recipes) {
    return countValues(recipes.map(ingredientsOf));
}

/**
 * The recipes that use any of `picks`, as `{ recipe, uses, needs }`: how many
 * of the picks each uses, and how many other ingredients it needs. The ones
 * that use the most come first, then those that need the fewest, then by name.
 * An optional ingredient counts when it is picked, but is never needed.
 */
export function rankRecipes(recipes, picks) {
    return recipes
        .map(recipe => {
            const ingredients = ingredientsOf(recipe);
            const uses = ingredients.filter(name => picks.includes(name)).length;
            // An older recipes-service doesn't send the optional ones, so all are needed
            const optional = recipe.optionalIngredientNames ?? [];
            const needs = ingredients.filter(name => !picks.includes(name) && !optional.includes(name)).length;
            return { recipe, uses, needs };
        })
        .filter(({ uses }) => uses > 0)
        .sort((a, b) => b.uses - a.uses
            || a.needs - b.needs
            || a.recipe.recipeName.localeCompare(b.recipe.recipeName));
}
