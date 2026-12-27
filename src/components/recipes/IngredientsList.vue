<template>
  <fr-card class="fill-height" title="Ingredients" :heading-level="2">
    <template v-if="$slots['header-end']" #header-end>
      <slot name="header-end"/>
    </template>
    <fr-table label="Ingredients" :items="rows" item-value="key" empty-text="No ingredients">
      <template #row="{ item: ingredient }">
        <!-- The amount and the name are the checkbox's labels: they name it,
             and a tap on either ticks it -->
        <tr>
          <td class="tick-col" shrink>
            <fr-checkbox
                :id="tickId(ingredient.index)"
                :model-value="ticked"
                :value="ingredient.index"
                @update:model-value="$emit('update:ticked', $event)"
            />
          </td>
          <td class="quantity-col" shrink data-align="end">
            <fr-text as="label" variant="inherit" :for="tickId(ingredient.index)" v-bind="tickedLook(ingredient.index)">
              <!-- 0 means that no amount is set, as for salt to taste -->
              <fr-text v-if="ingredient.quantity.value" as="span" variant="inherit" weight="bold">{{ ingredient.quantity.value }}</fr-text>
              {{ toDisplayUnit(ingredient.quantity.kind) }}
            </fr-text>
          </td>
          <td class="name-col">
            <fr-text as="label" variant="inherit" :for="tickId(ingredient.index)" v-bind="tickedLook(ingredient.index)">
              {{ ingredient.name }}
              <fr-text v-if="ingredient.notes" as="span" variant="inherit" muted class="ingredient-notes font-italic">
                {{ ingredient.notes }}
              </fr-text>
            </fr-text>
          </td>
        </tr>
      </template>
    </fr-table>
  </fr-card>
</template>

<script>
import {useId} from "vue";
import {FrCard, FrCheckbox, FrTable, FrText} from "@feral-auth/vue-components";
import measurements from "@/utils/measurements";

export default {
  name: "IngredientsList",

  components: {
    FrCard,
    FrCheckbox,
    FrTable,
    FrText,
  },

  props: {
    ingredients: {
      type: Array,
      default: () => [],
    },
    // v-model:ticked: the positions of the ingredients ticked off
    ticked: {
      type: Array,
      default: () => [],
    },
  },

  emits: ['update:ticked'],

  // The list is on the page and in cook mode at once, so its ids carry its own
  setup() {
    return { listId: useId() };
  },

  computed: {
    // An ingredient has no id, and a name can repeat
    rows() {
      return this.ingredients.map((ingredient, index) => ({ ...ingredient, index, key: `${ingredient.name}-${index}` }));
    },
  },

  methods: {
    tickId(index) {
      return `${this.listId}-ingredient-${index}`;
    },

    tickedLook(index) {
      const isTicked = this.ticked.includes(index);
      return { muted: isTicked, strike: isTicked };
    },

    toDisplayUnit(measurementKind) {
      return measurements.mapMeasurementKind(measurementKind);
    }
  },
}
</script>

