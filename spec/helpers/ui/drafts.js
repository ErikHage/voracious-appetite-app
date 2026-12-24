import { randomBytes } from 'node:crypto';

/**
 * Recipes for the Recipe editor tests, as a spec names them.
 *
 * A draft is what the test types into the form, laid out as the recipe file
 * should come out. Its name is unique (`Ui Draft 3F9A1C`), so it never
 * matches a live recipe's file, and recipes-service finds nothing to warn
 * about. Each one meets every rule in my-recipes' STANDARDS.md, unless a flaw
 * is asked for.
 */

const uniqueName = () => `Ui Draft ${randomBytes(3).toString('hex').toUpperCase()}`;

/** What each flaw does to a draft that meets every rule. */
const flaws = {
    none: draft => draft,
    // The link of a source, but not who it is
    'no source name': draft => ({ ...draft, source: { ...draft.source, name: '' } }),
    // A blank yield, which the file writes as null
    'no yield': draft => ({ ...draft, yield: { ...draft.yield, value: null } }),
};

export const draftFlaws = Object.keys(flaws);

/** A recipe to type into the form: `flaw` is a key of `flaws`. */
export function aDraft(flaw = 'none') {
    return flaws[flaw]({
        recipeName: uniqueName(),
        source: { name: 'Ui Test Kitchen', url: 'https://example.com/fries' },
        prep: { kind: 'minutes', value: 10 },
        cook: { kind: 'minutes', value: 30 },
        yield: { kind: 'servings', value: 4 },
        ingredients: [
            { name: 'Russet Potatoes', quantity: { kind: 'pounds', value: 2 }, notes: 'cut into wedges' },
            { name: 'Olive Oil', quantity: { kind: 'tablespoons', value: 2 }, notes: '' },
        ],
        steps: [
            { id: 1, text: 'Heat the oven to 425°F.' },
            { id: 2, text: 'Bake for 25-30 minutes.' },
        ],
        keywords: ['potato', 'oven'],
        nutrition: {
            servingSize: { type: 'cup', value: 1 },
            calories: 225,
            fats: 9.4,
            carbohydrates: 32.6,
            sugars: 0,
            protein: 2.7,
        },
    });
}

/**
 * A recipe file written before the standards, as some in my-recipes are:
 * amounts as text and steps numbered from 0. `recipeId` is a fixed v4 UUID
 * that no live recipe uses.
 */
export function anOldRecipeFile() {
    return {
        recipeId: '0b7c1f2e-3d4a-4e5f-9a6b-7c8d9e0f1a2b',
        recipeName: uniqueName(),
        prep: { kind: 'minutes', value: 5 },
        cook: { kind: 'minutes', value: 12 },
        yield: { kind: 'servings', value: '4' },
        ingredients: [
            { name: 'Flounder Fillets', quantity: { kind: '', value: '4' }, notes: '' },
            { name: 'Butter', quantity: { kind: 'cups', value: '0.25' }, notes: 'melted' },
        ],
        steps: [
            { id: 0, text: 'Heat the oven to 375°F.' },
            { id: 1, text: 'Bake for 12-15 minutes.' },
        ],
        keywords: ['fish', 'baked'],
        nutrition: {
            servingSize: { type: 'fillet', value: 1 },
            calories: 165,
            fats: 7,
            carbohydrates: 3,
            sugars: 1,
            protein: 28,
        },
    };
}
