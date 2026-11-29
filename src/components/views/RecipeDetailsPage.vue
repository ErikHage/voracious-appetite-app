<template>
  <!-- The recipe's name is the title, once it has loaded. The drawer's
       Recipes link is the way back. The sections sit 24px apart, the row's
       gap, both across and down. Nutrition grows to meet the bottom of the
       ingredients, so a long list leaves no hole in the left column -->
  <fr-page :title="selectedRecipe?.recipeName">
    <template v-if="selectedRecipe">
      <h3 v-if="!!keywords" class="mt-0 mb-6 px-4 px-sm-0">{{ keywords }}</h3>
      <fr-row>
        <fr-col cols="12" md="4" class="d-flex flex-column ga-6">
          <TimeAndYield
              :prep="selectedRecipe.prep"
              :cook="selectedRecipe.cook"
              :yield="selectedRecipe.yield"
          />
          <NutritionInfo
              class="flex-grow-1"
              :nutrition="selectedRecipe.nutrition"/>
        </fr-col>
        <fr-col cols="12" md="8">
          <IngredientsList
              :ingredients="selectedRecipe.ingredients"/>
        </fr-col>
        <fr-col cols="12">
          <PreparationStepsList
              :steps="selectedRecipe.steps"/>
        </fr-col>
      </fr-row>
    </template>
    <!-- Stays until a load succeeds -->
    <fr-alert v-else-if="selectedRecipeError" type="error" class="mx-auto" max-width="600">
      {{ errorMessage }}
    </fr-alert>
    <fr-skeleton
        v-else
        type="heading, paragraph, paragraph"
        elevation="2"
        class="mx-auto"
        max-width="600"
    />
  </fr-page>
</template>

<script>
import {mapActions, mapState} from "pinia";
import {
  FrAlert,
  FrCol,
  FrPage,
  FrRow,
  FrSkeleton,
} from "@feral-auth/vue-components";
import {useCommonStore} from "@/store";
import TimeAndYield from "@/components/recipes/TimeAndYield.vue";
import IngredientsList from "@/components/recipes/IngredientsList.vue";
import NutritionInfo from "@/components/recipes/NutritionInfo.vue";
import PreparationStepsList from "@/components/recipes/PreparationStepsList.vue";

export default {
  name: 'RecipeDetailsPage',

  components: {
    FrAlert,
    FrCol,
    FrPage,
    FrRow,
    FrSkeleton,
    PreparationStepsList,
    NutritionInfo,
    IngredientsList,
    TimeAndYield,
  },

  computed: {
    ...mapState(useCommonStore, {
      selectedRecipe: 'selectedRecipe',
      selectedRecipeError: 'selectedRecipeError',
    }),

    keywords() {
      if (this.selectedRecipe.keywords?.length > 0) {
        return this.selectedRecipe.keywords.join(", ");
      }
      return '';
    },

    errorMessage() {
      return this.selectedRecipeError === 'not-found'
          ? 'Recipe not found'
          : 'Unable to load this recipe';
    },
  },

  methods: {
    ...mapActions(useCommonStore, [
      'loadSelectedRecipe',
    ]),
  },

  watch: {
    // The router keeps this page when only the recipe changes (a pick in the
    // command palette), so mounting alone would leave the last recipe shown.
    // Leaving the page drops the id before it unmounts: nothing to load then
    '$route.params.recipeId'(recipeId) {
      if (recipeId) {
        this.loadSelectedRecipe(recipeId);
      }
    },
  },

  async mounted() {
    await this.loadSelectedRecipe(this.$route.params.recipeId);
  }
}
</script>
