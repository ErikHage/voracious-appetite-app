import { defineStore } from 'pinia';
import { shoppingListStorageKey } from "@/utils/constants";
import { totalText } from "@/utils/shopping-amounts";

const emptyList = () => ({ recipes: [], items: [], ticked: [] });

// What is saved, or null when it can't be read
function readList() {
    try {
        const saved = JSON.parse(localStorage.getItem(shoppingListStorageKey)) ?? emptyList();
        return ['recipes', 'items', 'ticked'].every(key => Array.isArray(saved[key])) ? saved : null;
    } catch {
        return null;
    }
}

// Lines go by name, whatever its case: an item typed as "milk" is Milk
const keyOf = name => name.trim().toLowerCase();

// It comes from the tap
const isBought = ({ name }) => keyOf(name) !== 'water';

/**
 * The shopping list this browser remembers:
 * - `recipes`: `{ recipeId, recipeName, scale, ingredients }`, each a copy of
 *   the recipe's ingredients as it was added, so the list needs no service.
 * - `items`: the names of the user's own.
 * - `ticked`: the keys of the lines ticked off.
 */
export const useShoppingListStore = defineStore('shoppingList', {
    state: () => readList() ?? emptyList(),

    getters: {
        hasRecipe: state => recipeId => state.recipes.some(recipe => recipe.recipeId === recipeId),

        /**
         * One line per name: `{ key, name, amount, isOptional, isTicked }`, by
         * name, the ticked ones last. A line is optional when it is in every
         * recipe that has it.
         */
        lines: (state) => {
            const byKey = new Map();
            const lineFor = (name) => {
                const key = keyOf(name);
                if (!byKey.has(key)) {
                    byKey.set(key, { key, name, quantities: [], isOptional: true });
                }
                return byKey.get(key);
            };

            state.recipes.flatMap(({ ingredients }) => ingredients).forEach(({ name, quantity, isOptional }) => {
                const line = lineFor(name);
                line.quantities.push(quantity);
                line.isOptional &&= isOptional;
            });
            state.items.forEach((name) => {
                lineFor(name).isOptional = false;
            });

            return [...byKey.values()]
                .map(({ quantities, ...line }) => ({
                    ...line,
                    amount: totalText(quantities),
                    isTicked: state.ticked.includes(line.key),
                }))
                .sort((a, b) => a.isTicked - b.isTicked || a.name.localeCompare(b.name));
        },
    },

    actions: {
        /** Adds a recipe as shown, at `scale`. One that is on the list already is replaced. */
        addRecipe({ recipeId, recipeName, ingredients }, scale) {
            const added = {
                recipeId,
                recipeName,
                scale,
                ingredients: ingredients.filter(isBought).map(({ name, quantity, notes }) => ({
                    name: name.trim(),
                    quantity: { kind: quantity.kind, value: quantity.value },
                    isOptional: /\boptional\b/i.test(notes ?? ''),
                })),
            };
            const keys = added.ingredients.map(({ name }) => keyOf(name));

            this.change(({ recipes, ticked, ...list }) => ({
                ...list,
                recipes: [...recipes.filter(recipe => recipe.recipeId !== recipeId), added],
                // What was bought was for less
                ticked: ticked.filter(key => !keys.includes(key)),
            }));
        },

        /** Takes in someone else's list, `{ recipes: [{ recipe, scale }], items }`, in place of this one or with it. */
        addShared({ recipes, items }, { replace }) {
            if (replace) {
                this.clear();
            }
            recipes.forEach(({ recipe, scale }) => this.addRecipe(recipe, scale));
            items.forEach(item => this.addItem(item));
        },

        removeRecipe(recipeId) {
            this.change(list => ({ ...list, recipes: list.recipes.filter(recipe => recipe.recipeId !== recipeId) }));
        },

        /** Adds the user's own item. One that is on the list already is only unticked. */
        addItem(text) {
            const name = text.trim();
            const key = keyOf(name);
            if (!name) {
                return;
            }
            this.change(({ items, ticked, ...list }) => ({
                ...list,
                items: items.some(item => keyOf(item) === key) ? items : [...items, name],
                ticked: ticked.filter(other => other !== key),
            }));
        },

        tickLine(key, isTicked) {
            this.change(({ ticked, ...list }) => {
                const others = ticked.filter(other => other !== key);
                return { ...list, ticked: isTicked ? [...others, key] : others };
            });
        },

        /** Takes it out of every recipe that has it. A recipe with nothing left goes too. */
        removeLine(key) {
            this.change(({ recipes, items, ticked }) => ({
                recipes: recipes
                    .map(recipe => ({ ...recipe, ingredients: recipe.ingredients.filter(({ name }) => keyOf(name) !== key) }))
                    .filter(({ ingredients }) => ingredients.length > 0),
                items: items.filter(item => keyOf(item) !== key),
                ticked: ticked.filter(other => other !== key),
            }));
        },

        clear() {
            this.change(emptyList);
        },

        // Starts from what is saved, as another tab may have added to it.
        // Ticks of lines that are gone go too, so that a line added again
        // starts without one
        change(changed) {
            const { recipes, items, ticked } = changed(readList() ?? this.$state);
            const keys = [...recipes.flatMap(({ ingredients }) => ingredients.map(({ name }) => name)), ...items].map(keyOf);
            const list = { recipes, items, ticked: ticked.filter(key => keys.includes(key)) };

            this.$patch(state => Object.assign(state, list));
            try {
                localStorage.setItem(shoppingListStorageKey, JSON.stringify(list));
            } catch {
                // No storage: remembered until the page is left
            }
        },
    },
});
