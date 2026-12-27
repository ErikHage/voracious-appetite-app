<template>
  <!-- A titled card of links to recipes. A long list scrolls in it -->
  <fr-card :title="title" :heading-level="2" padding="none">
    <fr-list class="recipe-links" :aria-label="title">
      <fr-list-item
          v-for="recipe in recipes"
          :key="recipe.recipeId"
          :title="recipe.recipeName"
          :to="`/recipes/${recipe.recipeId}`"
      />
    </fr-list>
  </fr-card>
</template>

<script>
import {FrCard, FrList, FrListItem} from "@feral-auth/vue-components";

export default {
  name: "RecipeLinks",

  components: {
    FrCard,
    FrList,
    FrListItem,
  },

  props: {
    title: {
      type: String,
      required: true,
    },
    // Recipe summaries, in the order to show them
    recipes: {
      type: Array,
      required: true,
    },
  },
}
</script>

<style scoped>
/* Room for the 8 recently viewed, some on two lines */
.recipe-links {
  max-height: 26rem;
  overflow-y: auto;
}

/* A long name takes a second line, rather than being cut off */
.recipe-links :deep(.v-list-item-title) {
  white-space: normal;
}
</style>
