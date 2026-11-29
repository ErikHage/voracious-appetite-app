<template>
  <!-- The recipe's name is the title, once it has loaded. The drawer's
       Recipes link is the way back. The sections sit 24px apart, the row's
       gap, both across and down. Nutrition grows to meet the bottom of the
       ingredients, so a long list leaves no hole in the left column -->
  <fr-page :title="selectedRecipe?.recipeName">
    <!-- The recipe is fetched again at the chosen scale. It stays shown
         while that load runs -->
    <template v-if="selectedRecipe" #actions>
      <div class="d-flex align-center ga-2">
        <fr-select
            v-model="scale"
            class="scale-select"
            label="Scale"
            :items="scales"
            hide-details
        />
        <fr-btn :loading="scalingStatus === 'loading'" @click="scaleRecipe">
          Scale
        </fr-btn>
      </div>
    </template>
    <template v-if="selectedRecipe">
      <fr-alert v-if="selectedRecipeScaleError" type="error" class="mb-6">
        Unable to scale this recipe
      </fr-alert>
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
  FrBtn,
  FrCol,
  FrPage,
  FrRow,
  FrSelect,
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
    FrBtn,
    FrCol,
    FrPage,
    FrRow,
    FrSelect,
    FrSkeleton,
    PreparationStepsList,
    NutritionInfo,
    IngredientsList,
    TimeAndYield,
  },

  data() {
    return {
      // The scale chosen in the select. The store holds the scale shown
      scale: 1,
      scales: [1, 2, 3],
    };
  },

  computed: {
    ...mapState(useCommonStore, {
      selectedRecipe: 'selectedRecipe',
      selectedRecipeError: 'selectedRecipeError',
      selectedRecipeScale: 'selectedRecipeScale',
      selectedRecipeScaleError: 'selectedRecipeScaleError',
      scalingStatus: 'scalingStatus',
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
      'scaleSelectedRecipe',
    ]),

    async scaleRecipe() {
      await this.scaleSelectedRecipe(this.$route.params.recipeId, this.scale);
      // After a failure, the select shows the scale that is still shown
      this.scale = this.selectedRecipeScale;
    },
  },

  watch: {
    // The router keeps this page when only the recipe changes (a pick in the
    // command palette), so mounting alone would leave the last recipe shown.
    // Leaving the page drops the id before it unmounts: nothing to load then
    // Another recipe opens at 1x
    '$route.params.recipeId'(recipeId) {
      if (recipeId) {
        this.scale = 1;
        this.loadSelectedRecipe(recipeId);
      }
    },
  },

  async mounted() {
    await this.loadSelectedRecipe(this.$route.params.recipeId);
  }
}
</script>

<style scoped>
/* Wide enough for the label and one digit */
.scale-select {
  width: 7rem;
}
</style>
