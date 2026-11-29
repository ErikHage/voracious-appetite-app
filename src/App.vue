<template>
  <!-- FrAppShell on every page: the side drawer, and the toolbar with the
       command palette and the theme menu. There's no login, so no user menu.
       The palette finds recipes too, and a recipe's page titles the window.
       The drawer reads "Feral" over the app's name, which doesn't fit on the
       title's one line. The window keeps index.html's title, which FrAppShell
       prefers to this one -->
  <fr-app-shell
      title="Feral"
      subtitle="Voracious Appetite"
      storage-prefix="voracious-appetite"
      :sections="sections"
      :active-view="activeView"
      :search-sources="searchSources"
      :view-title="viewTitle"
  >
    <!-- The page's place, as the component playground shows it: Recipes,
         then the recipe on its page; the last crumb alone on a small screen -->
    <template #toolbar-start>
      <fr-breadcrumbs
          :items="crumbs"
          density="compact"
          class="pa-0 text-no-wrap overflow-hidden"
          style="min-width: 0"
      />
    </template>
    <router-view/>
  </fr-app-shell>
</template>

<script>
import { mapState } from "pinia";
import { FrAppShell, FrBreadcrumbs } from "@feral-auth/vue-components";
import { useCommonStore } from "@/store";
import { activeViewFor, crumbsFor, sections } from "@/utils/navigation";
import { recipeSearchSource } from "@/utils/recipe-search-source";

export default {
  name: 'App',

  components: { FrAppShell, FrBreadcrumbs },

  data() {
    return {
      sections,
      searchSources: [recipeSearchSource(useCommonStore(), this.$router)],
    };
  },

  computed: {
    ...mapState(useCommonStore, ['selectedRecipe']),

    activeView() {
      return activeViewFor(this.$route.path);
    },

    // Below the shell's small-screen breakpoint, the toolbar has room for
    // the last crumb alone
    crumbs() {
      return crumbsFor(this.$route.path, this.selectedRecipe, this.$vuetify.display.smAndDown);
    },

    // The recipe's name once its page has loaded it. Until then, or when it
    // can't be, and on every other page, the shell names the window after
    // the page's link. The store keeps the last recipe after its page is
    // left, so the path must be its page's
    viewTitle() {
      const recipe = this.selectedRecipe;
      return recipe && this.$route.path === `/recipes/${recipe.recipeId}` ? recipe.recipeName : '';
    },
  },
}
</script>

<style>
/* On a phone, the page runs to the screen's edges. The shell's container
   (32px a side at every width) and the page's (16px) would leave a third of
   a narrow screen empty. Cards pad their own content, and the title moves
   in to line up with it. Below Vuetify's sm breakpoint, 600px */
@media (max-width: 599.98px) {
  .fr-app-shell__main > .v-container,
  .fr-app-shell__main .fr-container {
    padding-inline: 0 !important;
  }

  .fr-app-shell__main .fr-page-title {
    padding-inline: 16px;
  }
}
</style>
