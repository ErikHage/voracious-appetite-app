<template>
  <fr-card class="fill-height" title="Steps" :heading-level="2">
    <!-- Written instructions: FrProse numbers, indents and spaces them -->
    <fr-prose variant="body1">
      <ol>
        <li class="step" v-for="(step, index) in steps" :key="'prep-step-' + index">
          <!-- The text is the checkbox's label, so a tap on it ticks the step -->
          <fr-checkbox
              class="step-tick"
              :id="tickId(index)"
              :model-value="ticked"
              :value="index"
              @update:model-value="$emit('update:ticked', $event)"
          />
          <fr-text
              as="label"
              variant="inherit"
              :for="tickId(index)"
              :muted="ticked.includes(index)"
              :strike="ticked.includes(index)"
          >{{ step.text }}</fr-text>
        </li>
      </ol>
    </fr-prose>
  </fr-card>
</template>

<script>
import {useId} from "vue";
import {FrCard, FrCheckbox, FrProse, FrText} from "@feral-auth/vue-components";

export default {
  name: "PreparationStepsList",

  components: {
    FrCard,
    FrCheckbox,
    FrProse,
    FrText,
  },

  props: {
    steps: {
      type: Array,
      default: () => [],
    },
    // v-model:ticked: the positions of the steps ticked off
    ticked: {
      type: Array,
      default: () => [],
    },
  },

  emits: ['update:ticked'],

  setup() {
    return { listId: useId() };
  },

  methods: {
    tickId(index) {
      return `${this.listId}-step-${index}`;
    },
  },
}
</script>

<!-- The box sits beside the step's first line, and out of the flow, so that
     the list's own number stays on that line too. FrCheckbox is 40px high and
     a line 24px: the space between steps keeps one's box clear of the next's -->
<style scoped>
.step {
  position: relative;
  padding-left: 40px;
}

.step + .step {
  margin-top: 16px;
}

.step-tick {
  position: absolute;
  top: -8px;
  left: 0;
}
</style>
