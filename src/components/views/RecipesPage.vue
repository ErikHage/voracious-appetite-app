<template>
  <fr-page title="Recipes">
    <!-- Stays until a load succeeds: a fading message would leave an empty list
         with nothing saying why -->
    <fr-alert v-if="recipesLoadError" color="danger" class="mb-4">{{ recipesLoadError }}</fr-alert>
    <fr-card>
      <fr-text-field
          id="filter-recipes"
          class="mb-4"
          v-model="recipeFilter"
          placeholder="Search..."
          clearable
      />
      <!-- A row opens its recipe, on a click, Enter or Space -->
      <fr-table
          class="mb-4"
          height="65vh"
          label="Recipes"
          :items="filteredRecipes"
          item-value="recipeId"
          :loading="status === 'loading'"
          :empty-text="recipeFilter ? 'No recipe matches the search' : 'No recipes'"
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
import {FrAlert, FrCard, FrPage, FrTable, FrText, FrTextField} from "@feral-auth/vue-components";
import {useCommonStore} from "@/store";
import {recipeFilterStorageKey} from "@/utils/constants";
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
  },

  data() {
    return {
      // sessionStorage keeps the search for this visit only
      recipeFilter: sessionStorage.getItem(recipeFilterStorageKey) || '',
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
  },

  computed: {
    ...mapState(useCommonStore, {
      recipes: 'recipes',
      recipesLoadError: 'recipesLoadError',
      status: 'status',
    }),

    filteredRecipes() {
      let filtered = [...this.recipes];

      if (this.recipeFilter) {
        return this.recipes.filter(recipe => matchesRecipeSearch(recipe, this.recipeFilter));
      }

      return filtered.sort((a, b) =>
          a.recipeName.localeCompare(b.recipeName)
      );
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
