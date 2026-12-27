import { defineStore } from 'pinia';
import { favouritesStorageKey, recentlyViewedStorageKey } from "@/utils/constants";

const MOST_VIEWED = 8;

// What is saved, or null when it can't be read
function readIds(key) {
    try {
        const ids = JSON.parse(localStorage.getItem(key)) ?? [];
        return Array.isArray(ids) ? ids : null;
    } catch {
        return null;
    }
}

/**
 * The recipes this browser remembers, by id: the favourites, and the last
 * ones viewed, the latest first.
 *
 * An id stays saved when its recipe isn't in the recipe list, and whoever
 * shows it leaves it out. The list may lack it only for now.
 */
export const useSavedRecipesStore = defineStore('savedRecipes', {
    state: () => ({
        favourites: readIds(favouritesStorageKey) ?? [],
        recentlyViewed: readIds(recentlyViewedStorageKey) ?? [],
    }),

    getters: {
        isFavourite: state => recipeId => state.favourites.includes(recipeId),
    },

    actions: {
        toggleFavourite(recipeId) {
            const wasFavourite = this.isFavourite(recipeId);
            this.change('favourites', favouritesStorageKey, (ids) => {
                const others = ids.filter(id => id !== recipeId);
                return wasFavourite ? others : [...others, recipeId];
            });
        },

        noteViewed(recipeId) {
            this.change('recentlyViewed', recentlyViewedStorageKey,
                ids => [recipeId, ...ids.filter(id => id !== recipeId)].slice(0, MOST_VIEWED));
        },

        // Starts from what is saved, as another tab may have added to it
        change(list, key, changed) {
            this[list] = changed(readIds(key) ?? this[list]);
            try {
                localStorage.setItem(key, JSON.stringify(this[list]));
            } catch {
                // No storage: remembered until the page is left
            }
        },
    },
});
