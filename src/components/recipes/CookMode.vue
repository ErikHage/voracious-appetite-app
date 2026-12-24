<template>
  <!-- One step at a time, large enough to read from across a kitchen. It
       fills a phone's screen. The ingredients are beside the step, or below
       it where there is no room -->
  <fr-dialog
      :model-value="modelValue"
      :title="recipe.recipeName"
      :subtitle="`Step ${position + 1} of ${steps.length}`"
      :fullscreen="$vuetify.display.smAndDown"
      size="xl"
      closable
      scrollable
      dividers
      @update:model-value="$emit('update:modelValue', $event)"
  >
    <fr-row>
      <fr-col cols="12" md="7">
        <!-- Read out when it changes, for someone who isn't looking -->
        <div ref="step" aria-live="polite">
          <fr-text variant="inherit" as="p" class="cook-mode-step">{{ steps[position]?.text }}</fr-text>
        </div>
      </fr-col>
      <fr-col cols="12" md="5">
        <IngredientsList
            :ingredients="recipe.ingredients"
            :ticked="tickedIngredients"
            @update:ticked="$emit('update:tickedIngredients', $event)"
        />
      </fr-col>
    </fr-row>
    <template #actions-start>
      <fr-btn color="neutral" size="large" icon="mdi-chevron-left" :disabled="position === 0" @click="back">Back</fr-btn>
    </template>
    <template #actions>
      <fr-btn v-if="isLast" variant="filled" size="large" icon="mdi-check" @click="finish">Done</fr-btn>
      <fr-btn v-else variant="filled" size="large" icon="mdi-chevron-right" icon-position="end" @click="next">Next</fr-btn>
    </template>
  </fr-dialog>
</template>

<script>
import {FrBtn, FrCol, FrDialog, FrRow, FrText} from "@feral-auth/vue-components";
import IngredientsList from "@/components/recipes/IngredientsList.vue";
import {createWakeLock} from "@/utils/wake-lock";

export default {
  name: "CookMode",

  components: {
    FrBtn,
    FrCol,
    FrDialog,
    FrRow,
    FrText,
    IngredientsList,
  },

  props: {
    // v-model: whether it is open
    modelValue: {
      type: Boolean,
      default: false,
    },
    recipe: {
      type: Object,
      required: true,
    },
    // v-model:tickedIngredients and v-model:tickedSteps: the page's own ticks
    tickedIngredients: {
      type: Array,
      default: () => [],
    },
    tickedSteps: {
      type: Array,
      default: () => [],
    },
  },

  emits: ['update:modelValue', 'update:tickedIngredients', 'update:tickedSteps'],

  data() {
    return {
      // The step shown, counting from 0
      position: 0,
    };
  },

  computed: {
    steps() {
      return this.recipe.steps;
    },

    isLast() {
      return this.position >= this.steps.length - 1;
    },
  },

  methods: {
    // Moving on ticks the step off. Going back unticks nothing
    tickStep() {
      if (!this.tickedSteps.includes(this.position)) {
        this.$emit('update:tickedSteps', [...this.tickedSteps, this.position]);
      }
    },

    next() {
      this.tickStep();
      this.position += 1;
    },

    back() {
      this.position -= 1;
    },

    finish() {
      this.tickStep();
      this.$emit('update:modelValue', false);
    },

    // The arrow keys only move between steps: one too many presses doesn't
    // finish the recipe. With Alt, Ctrl or Cmd they are the browser's
    onKeydown(event) {
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) {
        return;
      }
      if (event.key === 'ArrowRight' && !this.isLast) {
        this.next();
      } else if (event.key === 'ArrowLeft' && this.position > 0) {
        this.back();
      }
    },

    // At the first step still to do, or the last one when none is
    open() {
      const toDo = this.steps.findIndex((_, index) => !this.tickedSteps.includes(index));
      this.position = toDo === -1 ? Math.max(this.steps.length - 1, 0) : toDo;
      window.addEventListener('keydown', this.onKeydown);
      this.wakeLock.start();
    },

    close() {
      window.removeEventListener('keydown', this.onKeydown);
      this.wakeLock.stop();
    },
  },

  watch: {
    // A phone may be scrolled down to the ingredients
    async position() {
      await this.$nextTick();
      this.$refs.step?.scrollIntoView?.({ block: 'nearest' });
    },

    modelValue(isOpen) {
      if (isOpen) {
        this.open();
      } else {
        this.close();
      }
    },
  },

  created() {
    this.wakeLock = createWakeLock();
    if (this.modelValue) {
      this.open();
    }
  },

  beforeUnmount() {
    this.close();
  },
}
</script>

<!-- FrText's own large sizes are headings, in a font this app doesn't load -->
<style scoped>
.cook-mode-step {
  font-size: 1.75rem;
  line-height: 1.3;
}
</style>
