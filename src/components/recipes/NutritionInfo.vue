<template>
  <fr-card title="Nutritional Information" :heading-level="2">
    <fr-table label="Nutritional Information" :items="rows" item-value="label">
      <template #row="{ item }">
        <tr>
          <th>{{ item.label }}</th>
          <td>{{ item.value }}</td>
        </tr>
      </template>
    </fr-table>
    <fr-checkbox
        v-if="canPrint"
        :model-value="printed"
        label="Include when printing"
        @update:model-value="$emit('update:printed', $event)"
    />
  </fr-card>
</template>

<script>
import {FrCard, FrCheckbox, FrTable} from "@feral-auth/vue-components";
import {nutritionText} from "@/utils/nutrition-text";

export default {
  name: "NutritionInfo",

  components: {
    FrCard,
    FrCheckbox,
    FrTable,
  },

  props: {
    nutrition: {
      type: Object,
      default: () => {},
    },
    // v-model:printed: whether the printed sheet has it too
    printed: {
      type: Boolean,
      default: false,
    },
  },

  emits: ['update:printed'],

  computed: {
    // Nothing known is nothing to print
    canPrint() {
      return nutritionText(this.nutrition) !== '';
    },

    servingSize() {
      const servingSize = this.nutrition.servingSize;

      if (servingSize?.value == null) {
        return '---';
      }

      return `${servingSize.value} ${servingSize.type ?? ''}`.trim();
    },

    calories() {
      return this.nutrition.calories ?? '---';
    },

    fats() {
      return this.nutrition.fats ?? '---';
    },

    carbs() {
      return this.nutrition.carbohydrates ?? '---';
    },

    sugars() {
      return this.nutrition.sugars ?? '---';
    },

    protein() {
      return this.nutrition.protein ?? '---';
    },

    rows() {
      return [
        { label: 'Serving Size', value: this.servingSize },
        { label: 'Calories', value: this.calories },
        { label: 'Fats (g)', value: this.fats },
        { label: 'Carbs (g)', value: this.carbs },
        { label: 'Sugars (g)', value: this.sugars },
        { label: 'Protein (g)', value: this.protein },
      ];
    },

  },
}
</script>
