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
        </fr-inline>
      </fr-card>
    </fr-stack>
  </fr-container>
</template>

<script>
import {mapActions, mapState} from "pinia";
import {FrAlert, FrBtn, FrCard, FrContainer, FrImage, FrInline, FrStack, FrText} from "@feral-auth/vue-components";
import {useCommonStore} from "@/store";
import {getAssetPath} from "@/utils/assets";
import {pickSurprise} from "@/utils/surprise-recipe";

export default {
  name: 'DashboardPage',

  components: {
    FrAlert,
    FrBtn,
    FrCard,
    FrContainer,
    FrImage,
    FrInline,
    FrStack,
    FrText,
  },

  data() {
    return {
      // Whether the recipes are loading for a surprise
      surprising: false,
      // Why there was no surprise, until the next try
      surpriseError: null,
    };
  },

  computed: {
    ...mapState(useCommonStore, ['recipes', 'recipesLoadError']),
  },

  methods: {
    ...mapActions(useCommonStore, ['loadRecipes']),

    getAssetPath,

    goToRecipesList() {
      this.$router.push("/recipes");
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

  beforeUnmount() {
    this.left = true;
  },
}
</script>
