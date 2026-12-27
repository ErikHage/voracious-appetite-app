<template>
  <!-- The app's front page: centred, unlike the other pages. The tagline
       is not a heading: it names no section -->
  <fr-container max-width="600">
    <fr-stack>
      <fr-text variant="h1" align="center">Voracious Appetite</fr-text>
      <fr-text variant="h6" as="p" weight="semibold" align="center">An Online Recipe Store</fr-text>
      <fr-image
          :src="getAssetPath('ai-cardinal.jpg')"
          alt="Logo"
          width="500"
          class="w-100 mx-auto"
      />
      <fr-card class="text-center" title="Let's Get Cooking!">
        <fr-alert v-if="surpriseError" color="danger" class="mb-4">{{ surpriseError }}</fr-alert>
        <fr-inline justify="center" wrap>
          <fr-btn @click="goToRecipesList">Recipes</fr-btn>
          <fr-btn icon="mdi-dice-multiple" :loading="surprising" @click="surpriseMe">Surprise me</fr-btn>
          <fr-btn icon="mdi-fridge" @click="goToWhatCanIMake">What can I make?</fr-btn>
        </fr-inline>
      </fr-card>
      <!-- Only once there is something in them. A recipe that no longer
           exists is left out -->
      <fr-row v-if="favouriteRecipes.length > 0 || recentRecipes.length > 0">
        <fr-col v-if="favouriteRecipes.length > 0" cols="12" sm="6">
          <RecipeLinks title="Favourites" :recipes="favouriteRecipes"/>
        </fr-col>
        <fr-col v-if="recentRecipes.length > 0" cols="12" sm="6">
          <RecipeLinks title="Recently viewed" :recipes="recentRecipes"/>
        </fr-col>
      </fr-row>
      <fr-alert v-else-if="listsError" color="danger">{{ listsError }}</fr-alert>
    </fr-stack>
  </fr-container>
</template>

<script>
import {mapActions, mapState} from "pinia";
import {FrAlert, FrBtn, FrCard, FrCol, FrContainer, FrImage, FrInline, FrRow, FrStack, FrText} from "@feral-auth/vue-components";
import RecipeLinks from "@/components/recipes/RecipeLinks.vue";
import {useCommonStore} from "@/store";
import {useSavedRecipesStore} from "@/store/saved-recipes";
import {getAssetPath} from "@/utils/assets";
import {pickSurprise} from "@/utils/surprise-recipe";

export default {
  name: 'DashboardPage',

  components: {
    FrAlert,
    FrBtn,
    FrCard,
    FrCol,
    FrContainer,
    FrImage,
    FrInline,
    FrRow,
    FrStack,
    FrText,
    RecipeLinks,
  },

  data() {
    return {
      // Whether the recipes are loading for a surprise
      surprising: false,
      // Why there was no surprise, until the next try
      surpriseError: null,
      // Why the favourites and recently viewed can't be shown
      listsError: null,
    };
  },

  computed: {
    ...mapState(useCommonStore, ['recipes', 'recipesLoadError']),
    ...mapState(useSavedRecipesStore, ['favourites', 'recentlyViewed']),

    favouriteRecipes() {
      return this.recipesWith(this.favourites)
          .sort((a, b) => a.recipeName.localeCompare(b.recipeName));
    },

    // The latest first
    recentRecipes() {
      return this.recipesWith(this.recentlyViewed);
    },
  },

  methods: {
    ...mapActions(useCommonStore, ['loadRecipes']),

    getAssetPath,

    // Only ids are saved, so a recipe shows its name of today
    recipesWith(ids) {
      return ids.map(id => this.recipes.find(({ recipeId }) => recipeId === id)).filter(Boolean);
    },

    goToRecipesList() {
      this.$router.push("/recipes");
    },

    goToWhatCanIMake() {
      this.$router.push("/what-can-i-make");
    },

    // The recipes may not have loaded yet, as this is the first page
    async surpriseMe() {
      this.surpriseError = null;
      if (this.recipes.length === 0) {
        this.surprising = true;
        await this.loadRecipes();
        this.surprising = false;
      }
      // Someone who went elsewhere meanwhile stays there
      if (this.left) {
        return;
      }
      const recipe = pickSurprise(this.recipes);
      if (recipe) {
        this.$router.push(`/recipes/${recipe.recipeId}`);
      } else {
        this.surpriseError = this.recipesLoadError ?? 'No recipes';
      }
    },
  },

  // The names come with the recipe list, which this page needs for nothing else
  async mounted() {
    if (this.recipes.length === 0 && (this.favourites.length > 0 || this.recentlyViewed.length > 0)) {
      await this.loadRecipes();
      this.listsError = this.recipesLoadError;
    }
  },

  beforeUnmount() {
    this.left = true;
  },
}
</script>
