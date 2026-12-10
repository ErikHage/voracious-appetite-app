<template>
  <fr-card class="fill-height" title="Ingredients" :heading-level="2">
    <fr-table label="Ingredients" :items="rows" item-value="key" empty-text="No ingredients">
      <template #row="{ item: ingredient }">
        <tr>
          <td class="quantity-col" shrink data-align="end">
            <fr-text as="span" variant="inherit" weight="bold">{{ ingredient.quantity.value }}</fr-text>
            {{ toDisplayUnit(ingredient.quantity.kind) }}
          </td>
          <td class="name-col">
            {{ ingredient.name }}
            <fr-text v-if="ingredient.notes" as="span" variant="inherit" muted class="ingredient-notes font-italic">
              {{ ingredient.notes }}
            </fr-text>
          </td>
        </tr>
      </template>
    </fr-table>
  </fr-card>
</template>

<script>
import {FrCard, FrTable, FrText} from "@feral-auth/vue-components";
import measurements from "@/utils/measurements";

export default {
  name: "IngredientsList",

  components: {
    FrCard,
    FrTable,
    FrText,
  },

  props: {
    ingredients: {
      type: Array,
      default: () => [],
    }
  },

  computed: {
    // An ingredient has no id, and a name can repeat
    rows() {
      return this.ingredients.map((ingredient, index) => ({ ...ingredient, key: `${ingredient.name}-${index}` }));
    },
  },

  methods: {
    toDisplayUnit(measurementKind) {
      return measurements.mapMeasurementKind(measurementKind);
    }
  },
}
</script>

