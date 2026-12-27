import { scaleIn, withScale } from "@/utils/recipe-link";

/**
 * A shopping list as sent to someone else: in a link, which the app opens, or
 * as text. The link has only the recipes' ids and scales, and the user's own
 * items. Ticks and removed lines are not in it.
 *
 *     ?recipe=<id>&recipe=<id>:2&item=Milk
 */

const listOf = value => [value ?? []].flat().filter(text => typeof text === 'string');

/** The list in an address's query. */
export function queryFor({ recipes, items }) {
    return {
        recipe: recipes.map(({ recipeId, scale }) => [recipeId, withScale({}, scale).scale].filter(Boolean).join(':')),
        item: [...items],
    };
}

/**
 * The list in an address: `{ recipes: [{ recipeId, scale }], items }`, or null
 * when there is none. What isn't a recipe's id is left out, as it would become
 * part of the service's address.
 */
export function sharedListIn(query) {
    const recipes = listOf(query.recipe)
        .map(text => text.match(/^([\w-]+)(?::(\w+))?$/))
        .filter(Boolean)
        .map(([, recipeId, scale]) => ({ recipeId, scale: scaleIn({ scale }) }));
    const items = listOf(query.item).filter(item => item.trim());

    return recipes.length > 0 || items.length > 0 ? { recipes, items } : null;
}

/** What is still to buy, as text. */
export function shoppingText(lines) {
    return ['Shopping list', ...lines.filter(({ isTicked }) => !isTicked).map(({ name, amount, isOptional }) =>
        `- ${name}${amount ? `: ${amount}` : ''}${isOptional ? ' (optional)' : ''}`)].join('\n');
}
