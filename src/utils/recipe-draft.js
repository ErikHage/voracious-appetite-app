/**
 * The Recipe editor's form, and the recipe JSON it reads and writes.
 *
 * A draft is what the form edits: every number as the field holds it (text or
 * a number, blank allowed) and the keywords as one comma-separated line. A
 * recipe is the JSON file as my-recipes' STANDARDS.md lays it out, with its
 * keys in the standard's order. recipes-service checks a recipe against the
 * standards. These functions only move values between the two shapes.
 */

export const timeKinds = ['minutes', 'hours'];

/** The units STANDARDS.md names, offered as suggestions for an ingredient's kind. */
export const unitSuggestions = [
    'teaspoons', 'tablespoons', 'cups', 'pints', 'quarts', 'gallons', 'ounces', 'fluid ounces',
    'pounds', 'grams', 'pinches', 'dashes', 'cloves', 'cans', 'packages', 'sticks', 'slices',
    'sprigs', 'large', 'medium', 'small',
];

export const nutritionKeys = ['calories', 'fats', 'carbohydrates', 'sugars', 'protein'];

export function emptyIngredient() {
    return { name: '', value: '', kind: '', notes: '' };
}

export function emptyStep() {
    return { text: '' };
}

/**
 * A new recipe: a new id, and one empty ingredient and step to start from.
 * `fileName` is the file a recipe was loaded from, and empty for a new one.
 */
export function emptyDraft() {
    return {
        fileName: '',
        recipeId: crypto.randomUUID(),
        recipeName: '',
        source: { name: '', url: '' },
        prep: { value: '', kind: 'minutes' },
        cook: { value: '', kind: 'minutes' },
        yield: { value: '', kind: '' },
        ingredients: [emptyIngredient()],
        steps: [emptyStep()],
        keywords: '',
        servingSize: { value: '', type: '' },
        calories: '',
        fats: '',
        carbohydrates: '',
        sugars: '',
        protein: '',
    };
}

/** A number, or null for a blank or anything that is not a number. */
function toNumber(value) {
    if (typeof value === 'number') {
        return Number.isFinite(value) ? value : null;
    }
    if (typeof value !== 'string' || value.trim() === '') {
        return null;
    }
    const number = Number(value);
    return Number.isFinite(number) ? number : null;
}

/** For a number field: the number, or blank. A string such as "2" becomes 2. */
function toField(value) {
    const number = toNumber(value);
    return number === null ? '' : number;
}

const textOf = value => (typeof value === 'string' ? value : '');

/**
 * A draft from a recipe file. Numbers written as text become numbers, and the
 * steps are numbered by their order in the list, as the form numbers them.
 * Other text stays as written, so recipes-service can report it.
 */
export function draftFromRecipe(recipe) {
    const nutrition = recipe.nutrition ?? {};
    const timeOf = time => ({
        value: toField(time?.value),
        kind: timeKinds.includes(time?.kind) ? time.kind : 'minutes',
    });

    return {
        recipeId: textOf(recipe.recipeId),
        recipeName: textOf(recipe.recipeName),
        source: { name: textOf(recipe.source?.name), url: textOf(recipe.source?.url) },
        prep: timeOf(recipe.prep),
        cook: timeOf(recipe.cook),
        yield: { value: toField(recipe.yield?.value), kind: textOf(recipe.yield?.kind) },
        ingredients: (Array.isArray(recipe.ingredients) ? recipe.ingredients : []).map(ingredient => ({
            name: textOf(ingredient?.name),
            value: toField(ingredient?.quantity?.value),
            kind: textOf(ingredient?.quantity?.kind),
            notes: textOf(ingredient?.notes),
        })),
        steps: (Array.isArray(recipe.steps) ? recipe.steps : []).map(step => ({ text: textOf(step?.text) })),
        keywords: (Array.isArray(recipe.keywords) ? recipe.keywords : []).join(', '),
        servingSize: {
            value: toField(nutrition.servingSize?.value),
            type: textOf(nutrition.servingSize?.type),
        },
        ...Object.fromEntries(nutritionKeys.map(key => [key, toField(nutrition[key])])),
    };
}

/**
 * `{ source }`, or nothing for a blank one: the standards leave out what there
 * is none of. A url without a name is kept, so recipes-service reports it.
 */
function sourceFromDraft({ name, url }) {
    if (!name.trim() && !url.trim()) {
        return {};
    }
    return { source: { name, ...(url.trim() ? { url } : {}) } };
}

/**
 * The recipe file for a draft, with its keys in the standard's order. A blank
 * number is null, so recipes-service reports it. Keywords are split on commas
 * and trimmed; every other text is as typed.
 */
export function recipeFromDraft(draft) {
    return {
        recipeId: draft.recipeId,
        recipeName: draft.recipeName,
        ...sourceFromDraft(draft.source),
        prep: { kind: draft.prep.kind, value: toNumber(draft.prep.value) },
        cook: { kind: draft.cook.kind, value: toNumber(draft.cook.value) },
        yield: { kind: draft.yield.kind, value: toNumber(draft.yield.value) },
        ingredients: draft.ingredients.map(ingredient => ({
            name: ingredient.name,
            quantity: { kind: ingredient.kind, value: toNumber(ingredient.value) },
            notes: ingredient.notes,
        })),
        steps: draft.steps.map((step, i) => ({ id: i + 1, text: step.text })),
        keywords: draft.keywords.split(',').map(keyword => keyword.trim()).filter(keyword => keyword),
        nutrition: {
            servingSize: { type: draft.servingSize.type, value: toNumber(draft.servingSize.value) },
            ...Object.fromEntries(nutritionKeys.map(key => [key, toNumber(draft[key])])),
        },
    };
}

/** A recipe as its file holds it: two-space indented JSON. */
export function recipeToJson(recipe) {
    return JSON.stringify(recipe, null, 2);
}

/**
 * The recipe in a file's text. Throws an Error that says what is wrong, for
 * text that is not JSON or not one recipe object.
 */
export function parseRecipeJson(text) {
    let parsed;
    try {
        parsed = JSON.parse(text);
    } catch {
        throw new Error('This is not JSON. Paste or load a recipe file.');
    }
    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
        throw new Error('This JSON is not one recipe. A recipe file holds one object.');
    }
    return parsed;
}

/**
 * The file name for a recipe name, as STANDARDS.md asks: lowercase kebab case.
 * `Crispy Oven Fries` -> `crispy-oven-fries.json`. Empty for an empty name.
 */
export function fileNameFor(recipeName) {
    const base = textOf(recipeName).trim().toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
    return base ? `${base}.json` : '';
}

const pathFields = [
    [/^recipeId$/, () => 'recipe-id'],
    [/^recipeName$/, () => 'recipe-name'],
    [/^source(?:\.(name|url))?$/, (key = 'name') => `source-${key}`],
    [/^(prep|cook|yield)(?:\.(kind|value))?$/, (part, key = 'value') => `${part}-${key}`],
    [/^ingredients\[(\d+)\](?:\.(name|notes))?$/, (i, key = 'name') => `ingredient-${i}-${key}`],
    [/^ingredients\[(\d+)\]\.quantity(?:\.(kind|value))?$/, (i, key = 'value') => `ingredient-${i}-${key}`],
    [/^steps\[(\d+)\](?:\.(?:id|text))?$/, i => `step-${i}-text`],
    [/^keywords(?:\[\d+\])?$/, () => 'keywords'],
    [/^nutrition\.servingSize(?:\.(type|value))?$/, (key = 'value') => `serving-size-${key}`],
    [/^nutrition\.(calories|fats|carbohydrates|sugars|protein)$/, key => `nutrition-${key}`],
];

/**
 * The id of the form field a problem's path names, such as
 * `ingredients[2].quantity.kind` -> `ingredient-2-kind`. Undefined for a path
 * with no field of its own, such as a missing key or the whole recipe.
 */
export function fieldIdFor(path) {
    for (const [pattern, idOf] of pathFields) {
        const match = pattern.exec(path);
        if (match) {
            return idOf(...match.slice(1));
        }
    }
    return undefined;
}
