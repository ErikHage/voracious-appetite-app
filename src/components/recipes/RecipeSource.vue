<template>
  <!-- Where the recipe came from: a link when there is one. It opens in a new
       tab, so the recipe being cooked stays open -->
  <fr-text variant="body2" as="p" muted class="recipe-source">
    Source:
    <fr-text v-if="isLink" as="a" variant="inherit" :href="source.url" target="_blank" rel="noopener noreferrer">{{ source.name }}</fr-text>
    <template v-else>{{ source.name }}</template>
  </fr-text>
</template>

<script>
import {FrText} from "@feral-auth/vue-components";
import {isWebAddress} from "@/utils/web-address";

export default {
  name: "RecipeSource",

  components: {
    FrText,
  },

  props: {
    // { name, url }, where the url may be left out
    source: {
      type: Object,
      required: true,
    },
  },

  computed: {
    isLink() {
      return isWebAddress(this.source.url);
    },
  },
}
</script>
