<template>
  <fr-card class="fill-height" title="Steps" :heading-level="2">
    <!-- Written instructions: FrProse numbers, indents and spaces them -->
    <fr-prose variant="body1">
      <ol>
        <li v-for="(step, index) in steps" :key="'prep-step-' + index">
          {{ step.text }}
        </li>
      </ol>
    </fr-prose>
  </fr-card>
</template>

<script>
import {FrCard, FrProse} from "@feral-auth/vue-components";

export default {
  name: "PreparationStepsList",

  components: {
    FrCard,
    FrProse,
  },

  props: {
    steps: {
      type: Array,
      default: () => [],
    },
  },
}
</script>
