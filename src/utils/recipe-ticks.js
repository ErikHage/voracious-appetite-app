import { recipeTicksStorageKey } from "@/utils/constants";

/**
 * The ingredients and steps ticked off while cooking a recipe, as their
 * positions in it: `{ ingredients: [0, 2], steps: [0] }`. Scaling keeps a
 * recipe's order, so ticks stay right at any scale.
 *
 * sessionStorage, so they survive a reload (a phone reloads a tab it had put
 * away) but not the tab, and the next time a recipe is cooked starts clean.
 */

const keyFor = recipeId => `${recipeTicksStorageKey}.${recipeId}`;

const positions = value => (Array.isArray(value) ? value.filter(Number.isInteger) : []);

export function loadTicks(recipeId) {
    let saved = null;
    try {
        saved = JSON.parse(sessionStorage.getItem(keyFor(recipeId)));
    } catch {
        // Not ours, or cut short: the same as none
    }
    return { ingredients: positions(saved?.ingredients), steps: positions(saved?.steps) };
}

export function saveTicks(recipeId, { ingredients, steps }) {
    if (ingredients.length === 0 && steps.length === 0) {
        sessionStorage.removeItem(keyFor(recipeId));
    } else {
        sessionStorage.setItem(keyFor(recipeId), JSON.stringify({ ingredients, steps }));
    }
}
