import measurements from "@/utils/measurements";
import { nutritionText } from "@/utils/nutrition-text";

/**
 * A recipe in words, for the printed sheet and for a copy as text, so that
 * the two always say the same. The recipe is as shown, so already scaled.
 */

/** Its times and yield as `{ label, text }`: only what it gives, and the scale only when it isn't 1. */
export function factsOf({ prep, cook, yield: yields }, scale = 1) {
    const facts = [['Prep', prep], ['Cook', cook], ['Yield', yields]]
        .filter(([, amount]) => amount)
        .map(([label, amount]) => ({ label, text: `${amount.value} ${amount.kind}` }));

    return scale === 1 ? facts : [...facts, { label: 'Scale', text: `${scale}×` }];
}

/** An amount of 0 means none is set, as for salt to taste: only its unit is given, if it has one. */
export const amountOf = ({ quantity }) =>
    `${quantity.value || ''} ${measurements.mapMeasurementKind(quantity.kind)}`.trim();

/** The address in full, as nobody can click paper. Undefined when there is no source. */
export function sourceOf({ source }) {
    const { name, url } = source ?? {};
    return name && url ? `${name}, ${url}` : name;
}

/** The whole recipe as plain text, in the order of the printed sheet. */
export function recipeText(recipe, { scale = 1, withNutrition = false } = {}) {
    const source = sourceOf(recipe);
    const sections = [
        [recipe.recipeName, ...factsOf(recipe, scale).map(({ label, text }) => `${label}: ${text}`)],
        ['Ingredients', ...recipe.ingredients.map(ingredient =>
            `- ${`${amountOf(ingredient)} ${ingredient.name}`.trim()}${ingredient.notes ? `, ${ingredient.notes}` : ''}`)],
        ['Steps', ...recipe.steps.map(({ text }, index) => `${index + 1}. ${text}`)],
        [withNutrition && nutritionText(recipe.nutrition), source && `Source: ${source}`].filter(Boolean),
    ];

    return sections.filter(lines => lines.length > 0).map(lines => lines.join('\n')).join('\n\n');
}
