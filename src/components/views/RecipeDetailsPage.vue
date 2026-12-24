<template>
  <!-- The recipe's name is the title, once it has loaded. The drawer's
       Recipes link is the way back. The sections sit 12px apart, the row's
       gap, both across and down. Nutrition grows to meet the bottom of the
       ingredients, so a long list leaves no hole in the left column -->
  <fr-page :title="selectedRecipe?.recipeName">
    <!-- The recipe is fetched again at the chosen scale. It stays shown
         while that load runs. The button lines up with the field, under
         the field's label -->
    <template v-if="selectedRecipe" #actions>
      <!-- Two groups, so that a phone wraps between them, not inside one -->
      <fr-inline align="end" justify="end" wrap>
        <fr-inline align="end">
          <fr-btn v-if="selectedRecipe.steps.length > 0" icon="mdi-chef-hat" @click="cooking = true">Cook</fr-btn>
          <fr-btn color="neutral" icon="mdi-printer" @click="printRecipe">Print</fr-btn>
        </fr-inline>
        <fr-inline align="end">
          <fr-select
              v-model="scale"
              label="Scale"
              :options="scales"
              width="7rem"
          />
          <fr-btn field-height :loading="scalingStatus === 'loading'" @click="scaleRecipe">
            Scale
          </fr-btn>
        </fr-inline>
      </fr-inline>
    </template>
    <template v-if="selectedRecipe">
      <fr-alert v-if="selectedRecipeScaleError" color="danger" class="mb-3">
        Unable to scale this recipe
      </fr-alert>
      <!-- Not a heading: the keywords name no section -->
      <fr-text v-if="!!keywords" variant="subtitle1" as="p" muted class="recipe-keywords mb-3 px-6 px-sm-0">
        {{ keywords }}
      </fr-text>
      <RecipeSource
          v-if="selectedRecipe.source?.name"
          class="mb-3 px-6 px-sm-0"
          :source="selectedRecipe.source"/>
      <fr-row>
        <fr-col cols="12" md="4" class="d-flex flex-column ga-3">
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
              :ingredients="selectedRecipe.ingredients"
              :ticked="ticks.ingredients"
              @update:ticked="tick({ ingredients: $event })">
            <!-- Clears the steps too: one button to start the recipe over -->
            <template v-if="hasTicks" #header-end>
              <fr-btn variant="text" size="small" @click="tick({ ingredients: [], steps: [] })">Clear ticks</fr-btn>
            </template>
          </IngredientsList>
        </fr-col>
        <fr-col cols="12">
          <PreparationStepsList
              :steps="selectedRecipe.steps"
              :ticked="ticks.steps"
              @update:ticked="tick({ steps: $event })"/>
        </fr-col>
      </fr-row>
      <CookMode
          v-model="cooking"
          :recipe="selectedRecipe"
          :ticked-ingredients="ticks.ingredients"
          :ticked-steps="ticks.steps"
          @update:ticked-ingredients="tick({ ingredients: $event })"
          @update:ticked-steps="tick({ steps: $event })"/>
      <RecipeSheet :recipe="selectedRecipe" :scale="selectedRecipeScale"/>
    </template>
    <!-- Stays until a load succeeds -->
    <fr-alert v-else-if="selectedRecipeError" color="danger" class="mx-auto" max-width="600">
      {{ errorMessage }}
    </fr-alert>
    <fr-skeleton v-else variant="article" width="600" class="mx-auto"/>
  </fr-page>
</template>

<script>
import {mapActions, mapState} from "pinia";
import {
  FrAlert,
  FrBtn,
  FrCol,
  FrInline,
  FrPage,
  FrRow,
  FrSelect,
  FrSkeleton,
  FrText,
} from "@feral-auth/vue-components";
import {useCommonStore} from "@/store";
import {listsOf, loadTicks, noTicks, saveTicks} from "@/utils/recipe-ticks";
import CookMode from "@/components/recipes/CookMode.vue";
import TimeAndYield from "@/components/recipes/TimeAndYield.vue";
import IngredientsList from "@/components/recipes/IngredientsList.vue";
import NutritionInfo from "@/components/recipes/NutritionInfo.vue";
import PreparationStepsList from "@/components/recipes/PreparationStepsList.vue";
import RecipeSheet from "@/components/recipes/RecipeSheet.vue";
import RecipeSource from "@/components/recipes/RecipeSource.vue";

export default {
  name: 'RecipeDetailsPage',

  components: {
    CookMode,
    FrAlert,
    FrBtn,
    FrCol,
    FrInline,
    FrPage,
    FrRow,
    FrSelect,
    FrSkeleton,
    FrText,
    PreparationStepsList,
    NutritionInfo,
    IngredientsList,
    RecipeSheet,
    RecipeSource,
    TimeAndYield,
  },

  data() {
    return {
      // The scale chosen in the select. The store holds the scale shown
      scale: 1,
      scales: [1, 2, 3],
      // Whether cook mode is open
      cooking: false,
      // What has been ticked off while cooking, kept for this visit
      ticks: noTicks(),
      // The lists they are ticks on, as the recipe loaded
      tickedLists: null,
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

    hasTicks() {
      return this.ticks.ingredients.length > 0 || this.ticks.steps.length > 0;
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

    async openRecipe(recipeId) {
      this.ticks = noTicks();
      await this.loadSelectedRecipe(recipeId);
      // Not when the load failed, or another recipe was opened meanwhile
      if (this.selectedRecipe && this.$route.params.recipeId === recipeId) {
        this.tickedLists = listsOf(this.selectedRecipe);
        this.ticks = loadTicks(recipeId, this.tickedLists);
      }
    },

    tick(changed) {
      this.ticks = { ...this.ticks, ...changed };
      saveTicks(this.$route.params.recipeId, this.tickedLists, this.ticks);
    },

    // RecipeSheet is what prints
    printRecipe() {
      window.print();
    },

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
        this.cooking = false;
        this.openRecipe(recipeId);
      }
    },
  },

  async mounted() {
    await this.openRecipe(this.$route.params.recipeId);
  }
}
</script>

