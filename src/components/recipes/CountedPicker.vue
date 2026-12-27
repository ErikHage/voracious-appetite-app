<template>
  <!-- Finds values by typing, and shows those chosen as chips. Each option
       says how many recipes have it. It has its own filter, as the library's
       also searches the counts -->
  <fr-autocomplete
      :model-value="modelValue"
      :aria-label="label"
      :placeholder="`${label}...`"
      :options="options"
      option-label="value"
      option-value="value"
      :filter="matches"
      :empty-text="emptyText"
      multiple
      chips
      removable-chips
      clear-on-select
      @update:model-value="$emit('update:modelValue', $event)"
  >
    <template #option="{ option }">{{ option.value }} ({{ option.count }})</template>
  </fr-autocomplete>
</template>

<script>
import {FrAutocomplete} from "@feral-auth/vue-components";

export default {
  name: "CountedPicker",

  components: {
    FrAutocomplete,
  },

  props: {
    // The values chosen
    modelValue: {
      type: Array,
      required: true,
    },
    label: {
      type: String,
      required: true,
    },
    // `{ value, count }` each, in the order to offer them
    options: {
      type: Array,
      required: true,
    },
    // What it says when nothing matches the text typed
    emptyText: {
      type: String,
      required: true,
    },
  },

  emits: ['update:modelValue'],

  methods: {
    matches(text, { value }) {
      return value.toLowerCase().includes(text.trim().toLowerCase());
    },
  },
}
</script>
