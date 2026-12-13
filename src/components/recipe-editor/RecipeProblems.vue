<template>
  <fr-alert v-if="problems.length === 0" id="recipe-problems" color="success">
    No problems found. The recipe meets the standards.
  </fr-alert>
  <fr-alert v-else id="recipe-problems" :color="errors.length > 0 ? 'danger' : 'warning'" :title="summary">
    <ul class="recipe-problems__list">
      <!-- Each part on one line: Vue keeps a space between tags on a line, but drops one at a
           line break, and a screen reader would run the words together. A problem with a field
           of its own links to it; one about the whole recipe can't -->
      <li v-for="(problem, i) in problems" :key="i" class="recipe-problems__item" :data-severity="problem.severity">
        <fr-text as="span" variant="inherit" weight="bold">{{ severityOf(problem) }}</fr-text> <fr-text v-if="fieldIdFor(problem.path)" as="span" variant="inherit" link class="recipe-problems__link" @click="$emit('select', fieldIdFor(problem.path))">{{ problem.path }}</fr-text><fr-text v-else-if="problem.path" as="span" variant="inherit">{{ problem.path }}</fr-text> <fr-text as="span" variant="inherit">{{ problem.message }}</fr-text>
      </li>
    </ul>
  </fr-alert>
</template>

<script>
import { FrAlert, FrText } from "@feral-auth/vue-components";
import { fieldIdFor } from "@/utils/recipe-draft";

const plural = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`;

/**
 * What recipes-service found wrong with the recipe: `result` is its
 * `{ valid, problems }`. Emits `select` with the id of the form field a
 * problem names, when the problem's path is clicked.
 */
export default {
  name: 'RecipeProblems',

  components: { FrAlert, FrText },

  props: {
    result: { type: Object, required: true },
  },

  emits: ['select'],

  computed: {
    problems() {
      return this.result.problems ?? [];
    },

    errors() {
      return this.problems.filter(problem => problem.severity === 'error');
    },

    /** `2 errors and 1 warning`, leaving out a kind there is none of. */
    summary() {
      const warnings = this.problems.length - this.errors.length;
      return [
        this.errors.length > 0 ? plural(this.errors.length, 'error') : '',
        warnings > 0 ? plural(warnings, 'warning') : '',
      ].filter(part => part).join(' and ');
    },
  },

  methods: {
    fieldIdFor,

    severityOf(problem) {
      return problem.severity === 'error' ? 'Error:' : 'Warning:';
    },
  },
}
</script>

<style scoped>
.recipe-problems__list {
  padding-inline-start: 20px;
}
</style>
