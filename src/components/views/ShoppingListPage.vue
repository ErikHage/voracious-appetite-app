<template>
  <fr-page title="Shopping list">
    <template v-if="lines.length > 0" #actions>
      <fr-inline gap="small" justify="end" wrap>
        <fr-icon-btn
            v-fr-tooltip="{ text: 'Share', location: 'bottom' }"
            icon="mdi-share-variant"
            label="Share"
            size="large"
            @click="shareList"
        />
        <!-- What is ticked off is not in the text, so there may be none -->
        <fr-icon-btn
            v-fr-tooltip="{ text: 'Copy as text', location: 'bottom' }"
            icon="mdi-content-copy"
            label="Copy as text"
            size="large"
            :disabled="lines.every(line => line.isTicked)"
            @click="copyList"
        />
        <fr-confirmation-dialog
            title="Clear the shopping list?"
            message="This removes every recipe and item, and it cannot be undone."
            confirm-text="Clear"
            confirm-color="danger"
            @confirm="clear"
        >
          <template #activator="{ props }">
            <fr-btn v-bind="props" variant="text">Clear list</fr-btn>
          </template>
        </fr-confirmation-dialog>
      </fr-inline>
    </template>
    <SharedListReceiver/>
    <fr-row>
      <fr-col cols="12" :md="recipes.length > 0 ? 8 : 12">
        <fr-card title="Items" :heading-level="2">
          <!-- Enter adds it, as the button does -->
          <fr-form @submit="addNewItem">
            <fr-text-field id="new-item" v-model="newItem" label="Add an item">
              <template #action>
                <fr-btn type="submit" :disabled="!newItem?.trim()">Add</fr-btn>
              </template>
            </fr-text-field>
          </fr-form>
          <fr-table v-if="lines.length > 0" label="Items" :items="lines" item-value="key" class="mt-4">
            <template #row="{ item: line }">
              <!-- The name and the amount are the checkbox's labels: they
                   name it, and a tap on either ticks it -->
              <tr>
                <td class="tick-col" shrink>
                  <fr-checkbox
                      :id="tickId(line)"
                      :model-value="line.isTicked"
                      @update:model-value="tickLine(line.key, $event)"
                  />
                </td>
                <td class="line-col">
                  <fr-text as="label" variant="inherit" :for="tickId(line)" :muted="line.isTicked" :strike="line.isTicked">
                    <fr-text as="span" variant="inherit" weight="bold">{{ line.name }}</fr-text>
                    <template v-if="line.amount">: {{ line.amount }}</template>
                    <fr-text v-if="line.isOptional" as="span" variant="inherit" muted class="font-italic"> optional</fr-text>
                  </fr-text>
                </td>
                <td shrink data-align="end">
                  <fr-icon-btn icon="mdi-close" :label="`Remove ${line.name}`" @click="removeLine(line.key)"/>
                </td>
              </tr>
            </template>
          </fr-table>
          <fr-text v-else muted class="mt-4">
            Nothing on the list yet. Add an item here, or a recipe's ingredients from its page.
          </fr-text>
        </fr-card>
      </fr-col>
      <fr-col v-if="recipes.length > 0" cols="12" md="4">
        <fr-card title="Recipes" :heading-level="2">
          <fr-table label="Recipes" :items="recipes" item-value="recipeId">
            <template #row="{ item: recipe }">
              <tr>
                <td>
                  <router-link :to="{ path: `/recipes/${recipe.recipeId}`, query: withScale({}, recipe.scale) }">
                    {{ recipe.recipeName }}</router-link>
                  <fr-text v-if="recipe.scale !== 1" as="span" variant="inherit" class="ms-1">{{ recipe.scale }}×</fr-text>
                </td>
                <td shrink data-align="end">
                  <fr-icon-btn
                      icon="mdi-close"
                      :label="`Remove ${recipe.recipeName}`"
                      @click="removeRecipe(recipe.recipeId)"/>
                </td>
              </tr>
            </template>
          </fr-table>
        </fr-card>
      </fr-col>
    </fr-row>
  </fr-page>
</template>

<script>
import {mapActions, mapState} from "pinia";
import {
  FrBtn,
  FrCard,
  FrCheckbox,
  FrCol,
  FrConfirmationDialog,
  FrForm,
  FrIconBtn,
  FrInline,
  FrPage,
  FrRow,
  FrTable,
  FrText,
  FrTextField,
  vFrTooltip,
} from "@feral-auth/vue-components";
import SharedListReceiver from "@/components/shopping/SharedListReceiver.vue";
import {useShoppingListStore} from "@/store/shopping-list";
import {withScale} from "@/utils/recipe-link";
import {copyText, shareLink} from "@/utils/sharing";
import {queryFor, shoppingText} from "@/utils/shopping-share";

export default {
  name: 'ShoppingListPage',

  components: {
    FrBtn,
    FrCard,
    FrCheckbox,
    FrCol,
    FrConfirmationDialog,
    FrForm,
    FrIconBtn,
    FrInline,
    FrPage,
    FrRow,
    FrTable,
    FrText,
    FrTextField,
    SharedListReceiver,
  },

  directives: {
    FrTooltip: vFrTooltip,
  },

  data() {
    return {
      newItem: '',
    };
  },

  computed: {
    ...mapState(useShoppingListStore, ['items', 'lines', 'recipes']),
  },

  methods: {
    ...mapActions(useShoppingListStore, ['addItem', 'clear', 'removeLine', 'removeRecipe', 'tickLine']),

    withScale,

    tickId({ key }) {
      return `shopping-${key.replace(/\s+/g, '-')}`;
    },

    async shareList() {
      await shareLink(this.$router, { title: 'Shopping list', to: { path: '/shopping-list', query: queryFor(this) } });
    },

    async copyList() {
      await copyText(shoppingText(this.lines), { copied: 'List copied', failed: 'Unable to copy the list' });
    },

    addNewItem() {
      this.addItem(this.newItem ?? '');
      this.newItem = '';
    },
  },
}
</script>
