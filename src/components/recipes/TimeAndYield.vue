<template>
  <fr-card title="Time and Yield" :heading-level="2">
    <fr-table label="Time and Yield" :items="rows" item-value="label" empty-text="No times or yield">
      <template #row="{ item }">
        <tr>
          <th>{{ item.label }}</th>
          <td>{{ item.value }} {{ item.kind }}</td>
        </tr>
      </template>
    </fr-table>
  </fr-card>
</template>

<script>
import {FrCard, FrTable} from "@feral-auth/vue-components";

export default {
  name: "TimeAndYield",

  components: {
    FrCard,
    FrTable,
  },

  props: {
    prep: {
      type: Object,
      default: null,
    },
    cook: {
      type: Object,
      default: null,
    },
    yield: {
      type: Object,
      default: null,
    },
  },

  computed: {
    // Only what the recipe gives
    rows() {
      return [['Prep Time', this.prep], ['Cook Time', this.cook], ['Yield', this.yield]]
          .filter(([, amount]) => amount)
          .map(([label, amount]) => ({ label, ...amount }));
    },
  },
}
</script>

