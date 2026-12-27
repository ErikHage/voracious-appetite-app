<template>
  <fr-page title="Recipes">
    <!-- Stays until a load succeeds: a fading message would leave an empty list
         with nothing saying why -->
    <fr-alert v-if="recipesLoadError" color="danger" class="mb-4">{{ recipesLoadError }}</fr-alert>
    <fr-card>
      <fr-text-field
          id="filter-recipes"
          class="mb-2"
          v-model="recipeFilter"
          placeholder="Search..."
          clearable
      />
      <fr-toggle-switch v-model="favouritesOnly" class="mb-2" label="Favourites only"/>
      <!-- A row opens its recipe, on a click, Enter or Space -->
      <fr-table
          class="mb-4"
          height="65vh"
          label="Recipes"
          :items="filteredRecipes"
          item-value="recipeId"
          :loading="status === 'loading'"
          :empty-text="emptyText"
          clickable-rows
      >
        <template #row="{ item }">
          <tr @click="onRecipeClick(item.recipeId)">
            <td>{{ item.recipeName }}</td>
          </tr>
        </template>
      </fr-table>
      <fr-text variant="body2" muted>Showing {{ filteredRecipes.length }} of {{ recipes.length }} recipes</fr-text>
    </fr-card>
  </fr-page>
</template>

<script>
import {mapActions, mapState} from "pinia";
import {FrAlert, FrCard, FrPage, FrTable, FrText, FrTextField, FrToggleSwitch} from "@feral-auth/vue-components";
import {useCommonStore} from "@/store";
import {useSavedRecipesStore} from "@/store/saved-recipes";
import {favouritesOnlyStorageKey, recipeFilterStorageKey} from "@/utils/constants";
import {matchesRecipeSearch} from "@/utils/recipe-search";

export default {
  name: 'RecipesPage',

  components: {
    FrAlert,
    FrCard,
    FrPage,
    FrTable,
    FrText,
    FrTextField,
    FrToggleSwitch,
  },

  data() {
    return {
      // sessionStorage keeps the search for this visit only
      recipeFilter: sessionStorage.getItem(recipeFilterStorageKey) || '',
      favouritesOnly: sessionStorage.getItem(favouritesOnlyStorageKey) === 'true',
    };
  },

  watch: {
    recipeFilter(value) {
      if (value) {
        sessionStorage.setItem(recipeFilterStorageKey, value);
      } else {
        sessionStorage.removeItem(recipeFilterStorageKey);
      }
    },

    favouritesOnly(isOn) {
      if (isOn) {
        sessionStorage.setItem(favouritesOnlyStorageKey, 'true');
      } else {
        sessionStorage.removeItem(favouritesOnlyStorageKey);
      }
    },
  },

  computed: {
    ...mapState(useCommonStore, {
      recipes: 'recipes',
      recipesLoadError: 'recipesLoadError',
      status: 'status',
    }),

    ...mapState(useSavedRecipesStore, ['isFavourite']),

    filteredRecipes() {
      let filtered = this.recipes.filter(({ recipeId }) => !this.favouritesOnly || this.isFavourite(recipeId));

      if (this.recipeFilter) {
        return filtered.filter(recipe => matchesRecipeSearch(recipe, this.recipeFilter));
      }

      return filtered.sort((a, b) =>
          a.recipeName.localeCompare(b.recipeName)
      );
    },

    emptyText() {
      if (this.recipeFilter) {
        return this.favouritesOnly ? 'No favourite matches the search' : 'No recipe matches the search';
      }
      return this.favouritesOnly ? "No favourites yet. Add one with the heart on a recipe's page" : 'No recipes';
    },
  },

  methods: {
    ...mapActions(useCommonStore, [
      'loadRecipes',
    ]),

    onRecipeClick(recipeId) {
      this.$router.push(`/recipes/${recipeId}`)
    },
  },

  async mounted() {
    await this.loadRecipes();
  },
}
</script>
