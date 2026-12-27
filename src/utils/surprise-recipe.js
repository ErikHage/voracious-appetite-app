import { lastSurpriseStorageKey } from "@/utils/constants";

/**
 * A recipe picked at random from `recipes`, or undefined when there are none.
 *
 * Never the one picked last time, unless it is the only one. That one's id is
 * kept in localStorage, so a reload or a later visit doesn't bring it back.
 */
export function pickSurprise(recipes) {
    const lastId = localStorage.getItem(lastSurpriseStorageKey);
    const others = recipes.filter(({ recipeId }) => recipeId !== lastId);
    const choices = others.length > 0 ? others : recipes;
    const recipe = choices[Math.floor(Math.random() * choices.length)];

    if (recipe) {
        localStorage.setItem(lastSurpriseStorageKey, recipe.recipeId);
    }
    return recipe;
}
