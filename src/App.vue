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
         then the recipe on its page. A trail too long for the toolbar is
         cut off at its edge -->
    <template #toolbar-start>
      <fr-breadcrumbs :items="crumbs"/>
    </template>
    <TimerBar/>
    <router-view/>
  </fr-app-shell>
</template>

<script>
import { mapState } from "pinia";
import { FrAppShell, FrBreadcrumbs } from "@feral-auth/vue-components";
import TimerBar from "@/components/timers/TimerBar.vue";
import { useCommonStore } from "@/store";
import { activeViewFor, crumbsFor, sections } from "@/utils/navigation";
import { recipeSearchSource } from "@/utils/recipe-search-source";

export default {
  name: 'App',

  components: { FrAppShell, FrBreadcrumbs, TimerBar },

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

    crumbs() {
      return crumbsFor(this.$route.path, this.selectedRecipe);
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

