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
  </fr-card>
</template>

<script>
import {FrCard, FrTable} from "@feral-auth/vue-components";

export default {
  name: "NutritionInfo",

  components: {
    FrCard,
    FrTable,
  },

  props: {
    nutrition: {
      type: Object,
      default: () => {},
    },
  },

  computed: {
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
