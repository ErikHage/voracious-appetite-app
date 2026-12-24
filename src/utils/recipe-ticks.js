import { recipeTicksStorageKey } from "@/utils/constants";

/**
 * The ingredients and steps ticked off while cooking a recipe, as their
 * positions in it: `{ ingredients: [0, 2], steps: [0] }`. Scaling keeps a
 * recipe's order, so ticks stay right at any scale.
 *
 * sessionStorage, so they survive a reload (a phone reloads a tab it had put
 * away) but not the tab, and the next time a recipe is cooked starts clean.
 *
 * An edited recipe keeps its id, but a position in it may now be something
 * else. So ticks are saved with the lists they were made on, and are dropped
 * when the recipe's lists are not the same.
 */

const keyFor = recipeId => `${recipeTicksStorageKey}.${recipeId}`;

/**
 * The names and texts that ticks stand beside. Take it from the recipe as it
 * loads, before scaling: a scaled step may word its amounts differently.
 */
export const listsOf = recipe => JSON.stringify([
    recipe.ingredients.map(({ name }) => name),
    recipe.steps.map(({ text }) => text),
]);

const positions = value => (Array.isArray(value) ? value.filter(Number.isInteger) : []);

export const noTicks = () => ({ ingredients: [], steps: [] });

export function loadTicks(recipeId, lists) {
    let saved = null;
    try {
        saved = JSON.parse(sessionStorage.getItem(keyFor(recipeId)));
    } catch {
        // Not ours, or cut short: the same as none
    }
    if (saved?.lists !== lists) {
        return noTicks();
    }
    return { ingredients: positions(saved?.ingredients), steps: positions(saved?.steps) };
}

export function saveTicks(recipeId, lists, { ingredients, steps }) {
    if (ingredients.length === 0 && steps.length === 0) {
        sessionStorage.removeItem(keyFor(recipeId));
    } else {
        sessionStorage.setItem(keyFor(recipeId), JSON.stringify({ lists, ingredients, steps }));
    }
}
