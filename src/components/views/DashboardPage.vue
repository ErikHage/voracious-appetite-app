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
        <fr-btn @click="goToRecipesList">Recipes</fr-btn>
      </fr-card>
    </fr-stack>
  </fr-container>
</template>

<script>
import {FrBtn, FrCard, FrContainer, FrImage, FrStack, FrText} from "@feral-auth/vue-components";
import {getAssetPath} from "@/utils/assets";

export default {
  name: 'DashboardPage',

  components: {
    FrBtn,
    FrCard,
    FrContainer,
    FrImage,
    FrStack,
    FrText,
  },

  methods: {
    getAssetPath,

    goToRecipesList() {
      this.$router.push("/recipes");
    },
  },
}
</script>
