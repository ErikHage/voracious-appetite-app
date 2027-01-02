<template>
  <fr-page title="What can I make?">
    <!-- Stays until a load succeeds, as on the recipe list -->
    <fr-alert v-if="recipesLoadError" color="danger" class="mb-4">{{ recipesLoadError }}</fr-alert>
    <fr-card>
      <CountedPicker
          id="pick-ingredients"
          v-model="picks"
          label="Ingredients"
          :options="ingredientCounts"
          empty-text="No ingredient matches"
      />
      <fr-text variant="body2" muted class="mt-2">
        Choose what you have. Salt, black pepper, water and optional ingredients never count as missing.
      </fr-text>
      <template v-if="picks.length > 0 && recipes.length > 0">
        <fr-list v-if="ranked.length > 0" class="mt-4" aria-label="Recipes that use what you chose">
          <fr-list-item
              v-for="{ recipe, uses, needs } in ranked"
              :key="recipe.recipeId"
              :title="recipe.recipeName"
              :subtitle="`Uses ${uses} of ${picks.length}, needs ${needs > 0 ? `${needs} more` : 'nothing else'}`"
              :to="`/recipes/${recipe.recipeId}`"
          />
        </fr-list>
        <!-- Only for a pick saved before the recipes changed -->
        <fr-text v-else class="mt-4">No recipe uses what you chose</fr-text>
      </template>
    </fr-card>
  </fr-page>
</template>

<script>
import {mapActions, mapState} from "pinia";
import {FrAlert, FrCard, FrList, FrListItem, FrPage, FrText} from "@feral-auth/vue-components";
import CountedPicker from "@/components/recipes/CountedPicker.vue";
import {useCommonStore} from "@/store";
import {pickedIngredientsStorageKey} from "@/utils/constants";
import {loadSessionList, saveSessionList} from "@/utils/session-list";
import {countIngredients, rankRecipes} from "@/utils/what-can-i-make";

export default {
  name: 'WhatCanIMakePage',

  components: {
    CountedPicker,
    FrAlert,
    FrCard,
    FrList,
    FrListItem,
    FrPage,
    FrText,
  },

  data() {
    return {
      // For this visit only, so that a look at a recipe doesn't lose them
      picks: loadSessionList(pickedIngredientsStorageKey),
    };
  },

  watch: {
    picks(names) {
      saveSessionList(pickedIngredientsStorageKey, names);
    },
  },

  computed: {
    ...mapState(useCommonStore, ['recipes', 'recipesLoadError']),

    ingredientCounts() {
      return countIngredients(this.recipes);
    },

    ranked() {
      return rankRecipes(this.recipes, this.picks);
    },
  },

  methods: {
    ...mapActions(useCommonStore, ['loadRecipes']),
  },

  async mounted() {
    await this.loadRecipes();
  },
}
</script>
