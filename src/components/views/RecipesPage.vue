<template>
  <fr-page title="Recipes">
    <!-- Stays until a load succeeds: a fading message would leave an empty list
         with nothing saying why -->
    <fr-alert v-if="recipesLoadError" color="danger" class="mb-4">{{ recipesLoadError }}</fr-alert>
    <fr-card>
      <fr-grid :min-item-width="280" :max-columns="2" class="mb-2">
        <fr-text-field
            id="filter-recipes"
            v-model="recipeFilter"
            placeholder="Search..."
            clearable
        />
        <CountedPicker
            id="filter-keywords"
            v-model="keywordFilter"
            label="Keywords"
            :options="keywordCounts"
            empty-text="No keyword matches"
        />
      </fr-grid>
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
import {FrAlert, FrCard, FrGrid, FrPage, FrTable, FrText, FrTextField, FrToggleSwitch} from "@feral-auth/vue-components";
import CountedPicker from "@/components/recipes/CountedPicker.vue";
import {useCommonStore} from "@/store";
import {useSavedRecipesStore} from "@/store/saved-recipes";
import {favouritesOnlyStorageKey, keywordFilterStorageKey, recipeFilterStorageKey} from "@/utils/constants";
import {countKeywords, hasEveryKeyword} from "@/utils/recipe-keywords";
import {matchesRecipeSearch} from "@/utils/recipe-search";
import {loadSessionList, saveSessionList} from "@/utils/session-list";

export default {
  name: 'RecipesPage',

  components: {
    CountedPicker,
    FrAlert,
    FrCard,
    FrGrid,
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
      keywordFilter: loadSessionList(keywordFilterStorageKey),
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

    keywordFilter(keywords) {
      saveSessionList(keywordFilterStorageKey, keywords);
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

    // Counted over every recipe, whatever the list is narrowed to
    keywordCounts() {
      return countKeywords(this.recipes);
    },

    filteredRecipes() {
      let filtered = this.recipes.filter(recipe =>
          (!this.favouritesOnly || this.isFavourite(recipe.recipeId)) && hasEveryKeyword(recipe, this.keywordFilter)
      );

      if (this.recipeFilter) {
        return filtered.filter(recipe => matchesRecipeSearch(recipe, this.recipeFilter));
      }

      return filtered.sort((a, b) =>
          a.recipeName.localeCompare(b.recipeName)
      );
    },

    emptyText() {
      const kind = this.favouritesOnly ? 'favourite' : 'recipe';
      if (this.keywordFilter.length > 0) {
        return this.recipeFilter
            ? `No ${kind} matches the search and has every keyword`
            : `No ${kind} has every keyword`;
      }
      if (this.recipeFilter) {
        return `No ${kind} matches the search`;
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
