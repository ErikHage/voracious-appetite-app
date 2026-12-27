<template>
  <!-- Takes in the list that a link brought, if this page was opened by one -->
  <fr-text v-if="isLoading" role="status" muted class="mb-4 px-6 px-sm-0">Loading the shared list…</fr-text>
  <fr-alert v-if="hasFailed" color="danger" class="mb-4">
    Unable to load the shared list
    <fr-btn variant="text" size="small" @click="receive">Try again</fr-btn>
  </fr-alert>
  <fr-dialog
      :model-value="isAsking"
      title="Use the shared list?"
      closable
      @update:model-value="$event || finish()"
  >
    You have a shopping list already. Add the shared one to it, or replace yours?
    <!-- Its own Cancel would be red, as Replace is -->
    <template #actions>
      <fr-btn variant="text" color="neutral" @click="finish">Cancel</fr-btn>
      <fr-btn variant="text" color="danger" @click="accept({ replace: true })">Replace mine</fr-btn>
      <fr-btn variant="text" @click="accept({ replace: false })">Add to mine</fr-btn>
    </template>
  </fr-dialog>
</template>

<script>
import {mapActions, mapState} from "pinia";
import {FrAlert, FrBtn, FrDialog, FrText, useToast} from "@feral-auth/vue-components";
import recipesApi from "@/api/recipes-api";
import {useShoppingListStore} from "@/store/shopping-list";
import {sharedListIn} from "@/utils/shopping-share";

export default {
  name: 'SharedListReceiver',

  components: {
    FrAlert,
    FrBtn,
    FrDialog,
    FrText,
  },

  data() {
    return {
      isLoading: false,
      hasFailed: false,
      isAsking: false,
      // What came, with the recipes loaded: `{ recipes: [{ recipe, scale }], items }`
      received: null,
    };
  },

  computed: {
    ...mapState(useShoppingListStore, ['lines']),
  },

  methods: {
    ...mapActions(useShoppingListStore, ['addShared']),

    // All of it or nothing, but for recipes that are gone: with those, the
    // link would never work again
    async receive() {
      const shared = sharedListIn(this.$route.query);
      if (!shared) {
        return;
      }
      this.hasFailed = false;
      this.isLoading = true;
      const answers = await Promise.allSettled(
          shared.recipes.map(({ recipeId, scale }) => recipesApi.getRecipeById(recipeId, scale)));
      if (this.hasLeft) {
        return;
      }
      this.isLoading = false;
      const failures = answers.filter(({ status }) => status === 'rejected').map(({ reason }) => reason);
      if (failures.some(({ status }) => status !== 404)) {
        failures.forEach(failure => console.error(failure));
        this.hasFailed = true;
        return;
      }

      this.received = {
        recipes: answers
            .map(({ value: recipe }, index) => ({ recipe, scale: shared.recipes[index].scale }))
            .filter(({ recipe }) => recipe),
        items: shared.items,
      };
      if (failures.length > 0) {
        useToast().danger(failures.length === 1
            ? 'One shared recipe is not available any more'
            : `${failures.length} shared recipes are not available any more`);
      }
      if (this.received.recipes.length === 0 && this.received.items.length === 0) {
        this.finish();
      } else if (this.lines.length > 0) {
        this.isAsking = true;
      } else {
        this.accept({ replace: false });
      }
    },

    accept({ replace }) {
      this.addShared(this.received, { replace });
      useToast().success(replace ? 'List replaced' : 'Shared list added');
      this.finish();
    },

    // Out of the address, so that a reload doesn't bring it in again
    finish() {
      this.isAsking = false;
      this.received = null;
      this.$router.replace({ query: {} });
    },
  },

  mounted() {
    this.receive();
  },

  beforeUnmount() {
    this.hasLeft = true;
  },
}
</script>
