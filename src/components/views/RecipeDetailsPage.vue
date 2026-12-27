<template>
  <!-- The recipe's name is the title, once it has loaded. The drawer's
       Recipes link is the way back. The sections sit 12px apart, the row's
       gap, both across and down. Nutrition grows to meet the bottom of the
       ingredients, so a long list leaves no hole in the left column -->
  <fr-page :title="selectedRecipe?.recipeName">
    <!-- Choosing a scale fetches the recipe again at it. The recipe stays
         shown while that load runs. The buttons line up with the field, under
         the field's label. Only Cook has its word: a touch screen shows no
         tooltip, so the page's main action can't rely on one -->
    <template v-if="selectedRecipe" #actions>
      <!-- Two groups, so that a phone wraps between them. Close
           together, the first fits one line of a phone 360 pixels wide -->
      <fr-inline align="end" justify="end" wrap>
        <fr-inline gap="small" justify="end" wrap>
          <fr-btn v-if="selectedRecipe.steps.length > 0" icon="mdi-chef-hat" @click="cooking = true">Cook</fr-btn>
          <!-- Below, as beside it a tooltip would cover the next control -->
          <fr-icon-btn
              v-fr-tooltip="{ text: heart.label, location: 'bottom' }"
              :icon="heart.icon"
              :label="heart.label"
              size="large"
              @click="toggleFavourite(selectedRecipe.recipeId)"
          />
          <fr-icon-btn
              v-fr-tooltip="{ text: 'Share', location: 'bottom' }"
              icon="mdi-share-variant"
              label="Share"
              size="large"
              @click="shareRecipe"
          />
          <fr-icon-btn
              v-fr-tooltip="{ text: 'Print', location: 'bottom' }"
              icon="mdi-printer"
              label="Print"
              size="large"
              @click="printRecipe"
          />
          <fr-icon-btn
              v-fr-tooltip="{ text: 'Copy as text', location: 'bottom' }"
              icon="mdi-content-copy"
              label="Copy as text"
              size="large"
              @click="copyRecipe"
          />
        </fr-inline>
        <fr-select
            :model-value="scale"
            label="Scale"
            :options="scales"
            :loading="scalingStatus === 'loading'"
            width="7rem"
            @update:model-value="scaleRecipe"
        />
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
              v-model:printed="printNutrition"
              class="flex-grow-1"
              :nutrition="selectedRecipe.nutrition"/>
        </fr-col>
        <fr-col cols="12" md="8">
          <IngredientsList
              :ingredients="selectedRecipe.ingredients"
              :ticked="ticks.ingredients"
              @update:ticked="tick({ ingredients: $event })">
            <template #header-end>
              <!-- Clears the steps too: one button to start the recipe over -->
              <fr-btn
                  v-if="hasTicks"
                  variant="text"
                  size="small"
                  @click="tick({ ingredients: [], steps: [] })"
              >Clear ticks</fr-btn>
              <!-- Here, not with the others: a sixth would not fit their line on a phone -->
              <fr-icon-btn
                  v-if="selectedRecipe.ingredients.length > 0"
                  v-fr-tooltip="{ text: 'Add to shopping list', location: 'bottom' }"
                  icon="mdi-cart-plus"
                  label="Add to shopping list"
                  @click="addToShoppingList"
              />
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
      <RecipeSheet :recipe="selectedRecipe" :scale="selectedRecipeScale" :with-nutrition="printNutrition"/>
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
  FrIconBtn,
  FrInline,
  FrPage,
  FrRow,
  FrSelect,
  FrSkeleton,
  FrText,
  useToast,
  vFrTooltip,
} from "@feral-auth/vue-components";
import {useCommonStore} from "@/store";
import {useSavedRecipesStore} from "@/store/saved-recipes";
import {useShoppingListStore} from "@/store/shopping-list";
import {printNutritionStorageKey} from "@/utils/constants";
import {listsOf, loadTicks, noTicks, saveTicks} from "@/utils/recipe-ticks";
import {scaleIn, scales, withScale} from "@/utils/recipe-link";
import {recipeText} from "@/utils/recipe-text";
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
    FrIconBtn,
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

  directives: {
    FrTooltip: vFrTooltip,
  },

  data() {
    return {
      // The scale chosen, in the select or by the address the page opened
      // at. The store holds the scale shown
      scale: scaleIn(this.$route.query),
      scales,
      // Whether cook mode is open
      cooking: false,
      // Whether the printed sheet has the nutrition, remembered for every recipe
      printNutrition: localStorage.getItem(printNutritionStorageKey) === 'true',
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
    ...mapState(useSavedRecipesStore, ['isFavourite']),
    ...mapState(useShoppingListStore, ['hasRecipe']),

    // Filled in for a favourite, and named for what a press does
    heart() {
      return this.isFavourite(this.selectedRecipe.recipeId)
          ? { icon: 'mdi-heart', label: 'Remove from favourites' }
          : { icon: 'mdi-heart-outline', label: 'Add to favourites' };
    },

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
    ...mapActions(useSavedRecipesStore, ['noteViewed', 'toggleFavourite']),
    ...mapActions(useShoppingListStore, ['addRecipe']),

    async openRecipe(recipeId) {
      this.ticks = noTicks();
      await this.loadSelectedRecipe(recipeId);
      // Not when the load failed, or another recipe was opened meanwhile
      if (this.selectedRecipe && this.$route.params.recipeId === recipeId) {
        this.noteViewed(recipeId);
        this.tickedLists = listsOf(this.selectedRecipe);
        this.ticks = loadTicks(recipeId, this.tickedLists);
        // Always loaded at 1x first, which is what the ticks are kept by
        if (this.scale === 1) {
          this.putScaleInAddress(1);
        } else {
          await this.scaleRecipe(this.scale);
        }
      }
    },

    tick(changed) {
      this.ticks = { ...this.ticks, ...changed };
      saveTicks(this.$route.params.recipeId, this.tickedLists, this.ticks);
    },

    // At the scale shown. Pressed again, it replaces what it added
    addToShoppingList() {
      const wasOnList = this.hasRecipe(this.selectedRecipe.recipeId);
      this.addRecipe(this.selectedRecipe, this.selectedRecipeScale);
      useToast().success(wasOnList ? 'Updated on the shopping list' : 'Added to the shopping list');
    },

    // RecipeSheet is what prints
    printRecipe() {
      window.print();
    },

    // What the sheet would print. A browser can refuse the clipboard
    async copyRecipe() {
      const text = recipeText(this.selectedRecipe, {
        scale: this.selectedRecipeScale,
        withNutrition: this.printNutrition,
      });
      try {
        await navigator.clipboard.writeText(text);
        useToast().success('Recipe copied');
      } catch (err) {
        console.error(err);
        useToast().danger('Unable to copy this recipe');
      }
    },

    // By the phone's own share sheet. A computer can have one too, but there
    // a copied link is quicker
    async shareRecipe() {
      const { recipeName } = this.selectedRecipe;
      // The scale shown, which the address may still be catching up with
      const { href } = this.$router.resolve({
        path: this.$route.path,
        query: withScale({}, this.selectedRecipeScale),
      });
      const url = new URL(href, window.location.origin).href;
      if (navigator.share && window.matchMedia('(pointer: coarse)').matches) {
        try {
          await navigator.share({ title: recipeName, url });
          return;
        } catch (err) {
          // Closed without choosing: nothing went wrong
          if (err.name === 'AbortError') {
            return;
          }
          console.error(err);
        }
      }
      try {
        await navigator.clipboard.writeText(url);
        useToast().success('Link copied');
      } catch (err) {
        console.error(err);
        useToast().danger('Unable to copy the link');
      }
    },

    async scaleRecipe(scale) {
      const { recipeId } = this.$route.params;
      this.scale = scale;
      await this.scaleSelectedRecipe(recipeId, scale);
      // After a failure, the select goes back to the scale that is still
      // shown. Not while a scale chosen since is loading, nor once another
      // recipe is open
      if (this.scalingStatus !== 'loading' && this.$route.params.recipeId === recipeId) {
        this.scale = this.selectedRecipeScale;
        this.putScaleInAddress(this.scale);
      }
    },

    // So that a reload, a bookmark or the address itself keeps it. In place
    // of the last one: the browser's back button leaves the recipe, and
    // doesn't go through its scales
    putScaleInAddress(scale) {
      const query = withScale(this.$route.query, scale);
      if (query.scale !== this.$route.query.scale) {
        this.$router.replace({ query });
      }
    },
  },

  watch: {
    printNutrition(isPrinted) {
      if (isPrinted) {
        localStorage.setItem(printNutritionStorageKey, 'true');
      } else {
        localStorage.removeItem(printNutritionStorageKey);
      }
    },

    // The router keeps this page when only the recipe changes (a pick in the
    // command palette), so mounting alone would leave the last recipe shown.
    // Leaving the page drops the id before it unmounts: nothing to load then.
    // Another recipe opens at the scale in its address, or 1x. So does this
    // one, when it is picked in the palette again
    $route(to, from) {
      const { recipeId } = to.params;
      const scale = scaleIn(to.query);
      if (recipeId && recipeId !== from.params.recipeId) {
        this.scale = scale;
        this.cooking = false;
        this.openRecipe(recipeId);
      } else if (recipeId && scale !== this.scale) {
        this.scaleRecipe(scale);
      }
    },
  },

  async mounted() {
    await this.openRecipe(this.$route.params.recipeId);
  }
}
</script>

