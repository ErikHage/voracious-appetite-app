<template>
  <!-- Every field's label sits inside it, Vuetify's floating label -->
  <fr-field-defaults-provider label-position="inside">
  <fr-page title="Recipe editor">
    <template #actions>
      <fr-btn id="clear-draft" label="Clear" variant="text" color="neutral" @click="clearDraft"/>
      <fr-btn id="load-recipe" label="Load" variant="text" icon="mdi-file-upload" @click="openLoad"/>
      <fr-btn id="check-recipe" label="Check" variant="tonal" :loading="checking" @click="check"/>
      <fr-btn id="convert-to-json" label="Convert to JSON" :loading="checking" @click="convert"/>
    </template>

    <!-- The JSON is built whether or not the check can run: building it is the
         page's main job, and it needs nothing from the service -->
    <fr-alert v-if="checkError" id="check-error" color="warning" class="mb-4">{{ checkError }}</fr-alert>
    <recipe-problems v-else-if="result" class="mb-4" :result="result" @select="goToField"/>

    <fr-tabs
        v-model="tab"
        label="Recipe editor views"
        id-prefix="editor-tab-"
        :options="[{ label: 'Form', value: 'form' }, { label: 'JSON', value: 'json' }]"
    >
      <template #default="{ tab: shown }">
        <fr-stack v-if="shown === 'form'">
          <!-- A loaded file keeps its name: the check takes the recipe as that file, and
               Download saves over it, even where the recipe's name gives another file -->
          <fr-card title="Details" :subtitle="draft.fileName ? `Loaded from ${draft.fileName}` : undefined" :heading-level="2">
            <fr-stack>
              <fr-text-field id="recipe-id" v-model="draft.recipeId" label="Recipe id" readonly v-bind="feedback('recipe-id')"/>
              <fr-text-field id="recipe-name" v-model="draft.recipeName" label="Recipe name" v-bind="feedback('recipe-name')"/>
              <fr-row>
                <fr-col :cols="12" :md="6">
                  <fr-text-field id="source-name" v-model="draft.source.name" label="Source" description="Optional: the website, book or person it is from" v-bind="feedback('source-name')"/>
                </fr-col>
                <fr-col :cols="12" :md="6">
                  <fr-text-field id="source-url" v-model="draft.source.url" label="Source link" description="Optional, e.g. https://example.com/recipe" v-bind="feedback('source-url')"/>
                </fr-col>
              </fr-row>
              <fr-text-field
                  id="keywords"
                  v-model="draft.keywords"
                  label="Keywords"
                  description="Comma separated, e.g. sweet potato, oven, dessert"
                  v-bind="feedback('keywords')"
              />
              <fr-row v-for="part in times" :key="part.key">
                <fr-col :cols="6">
                  <fr-text-field :id="`${part.key}-value`" v-model="draft[part.key].value" :label="part.label" type="number" v-bind="feedback(`${part.key}-value`)"/>
                </fr-col>
                <fr-col :cols="6">
                  <fr-select :id="`${part.key}-kind`" v-model="draft[part.key].kind" :label="`${part.label} in`" :options="timeKinds" v-bind="feedback(`${part.key}-kind`)"/>
                </fr-col>
              </fr-row>
              <fr-row>
                <fr-col :cols="6">
                  <fr-text-field id="yield-value" v-model="draft.yield.value" label="Yield" type="number" v-bind="feedback('yield-value')"/>
                </fr-col>
                <fr-col :cols="6">
                  <fr-text-field id="yield-kind" v-model="draft.yield.kind" label="Yield kind" placeholder="servings" v-bind="feedback('yield-kind')"/>
                </fr-col>
              </fr-row>
            </fr-stack>
          </fr-card>

          <fr-card title="Ingredients" :heading-level="2">
            <!-- The units STANDARDS.md names, as suggestions: any other kind can still be typed -->
            <datalist id="unit-suggestions">
              <option v-for="unit in unitSuggestions" :key="unit" :value="unit"/>
            </datalist>
            <fr-stack>
              <fr-row v-for="(ingredient, i) in draft.ingredients" :key="i" class="ingredient-row" align="end">
                <fr-col :cols="12" :md="3">
                  <fr-text-field :id="`ingredient-${i}-name`" v-model="ingredient.name" :label="`Ingredient ${i + 1}`" v-bind="feedback(`ingredient-${i}-name`)"/>
                </fr-col>
                <fr-col :cols="4" :md="2">
                  <fr-text-field :id="`ingredient-${i}-value`" v-model="ingredient.value" label="Amount" type="number" v-bind="feedback(`ingredient-${i}-value`)"/>
                </fr-col>
                <fr-col :cols="8" :md="3">
                  <fr-text-field :id="`ingredient-${i}-kind`" v-model="ingredient.kind" label="Unit" list="unit-suggestions" v-bind="feedback(`ingredient-${i}-kind`)"/>
                </fr-col>
                <fr-col :cols="10" :md="3">
                  <fr-text-field :id="`ingredient-${i}-notes`" v-model="ingredient.notes" label="Notes" v-bind="feedback(`ingredient-${i}-notes`)"/>
                </fr-col>
                <fr-col :cols="2" :md="1">
                  <fr-icon-btn
                      :id="`ingredient-${i}-delete`"
                      icon="mdi-delete"
                      color="danger"
                      :label="`Delete ingredient ${i + 1}`"
                      @click="draft.ingredients.splice(i, 1)"
                  />
                </fr-col>
              </fr-row>
              <fr-inline>
                <fr-btn id="add-ingredient" label="Add ingredient" icon="mdi-plus" variant="tonal" @click="draft.ingredients.push(emptyIngredient())"/>
              </fr-inline>
            </fr-stack>
          </fr-card>

          <fr-card title="Steps" :heading-level="2">
            <fr-stack>
              <fr-row v-for="(step, i) in draft.steps" :key="i" class="step-row" align="end">
                <fr-col :cols="10" :md="11">
                  <fr-textarea :id="`step-${i}-text`" v-model="step.text" :label="`Step ${i + 1}`" rows="2" auto-grow v-bind="feedback(`step-${i}-text`)"/>
                </fr-col>
                <fr-col :cols="2" :md="1">
                  <fr-icon-btn :id="`step-${i}-delete`" icon="mdi-delete" color="danger" :label="`Delete step ${i + 1}`" @click="draft.steps.splice(i, 1)"/>
                </fr-col>
              </fr-row>
              <fr-inline>
                <fr-btn id="add-step" label="Add step" icon="mdi-plus" variant="tonal" @click="draft.steps.push(emptyStep())"/>
              </fr-inline>
            </fr-stack>
          </fr-card>

          <fr-card title="Nutrition" subtitle="For one serving size, for the recipe as written" :heading-level="2">
            <fr-stack>
              <fr-row>
                <fr-col :cols="6">
                  <fr-text-field id="serving-size-value" v-model="draft.servingSize.value" label="Serving size" type="number" v-bind="feedback('serving-size-value')"/>
                </fr-col>
                <fr-col :cols="6">
                  <fr-text-field id="serving-size-type" v-model="draft.servingSize.type" label="Serving size type" placeholder="cup" v-bind="feedback('serving-size-type')"/>
                </fr-col>
              </fr-row>
              <fr-row>
                <fr-col v-for="nutrient in nutrients" :key="nutrient.key" :cols="6" :md="4">
                  <fr-text-field :id="`nutrition-${nutrient.key}`" v-model="draft[nutrient.key]" :label="nutrient.label" type="number" v-bind="feedback(`nutrition-${nutrient.key}`)"/>
                </fr-col>
              </fr-row>
            </fr-stack>
          </fr-card>
        </fr-stack>

        <fr-stack v-else>
          <fr-alert v-if="!json" color="info" :live="false">Convert the form to JSON to see the recipe file here.</fr-alert>
          <template v-else>
            <fr-inline justify="space-between" wrap>
              <fr-text id="file-name" variant="body1" weight="bold">{{ fileName || 'Give the recipe a name to name its file' }}</fr-text>
              <fr-inline gap="small">
                <fr-btn id="copy-json" :label="copied ? 'Copied' : 'Copy'" icon="mdi-content-copy" variant="tonal" @click="copyJson"/>
                <fr-btn id="download-json" label="Download" icon="mdi-download" variant="tonal" :disabled="!fileName" @click="downloadJson"/>
              </fr-inline>
            </fr-inline>
            <fr-code-block id="recipe-json" label="Recipe JSON">{{ json }}</fr-code-block>
          </template>
        </fr-stack>
      </template>
    </fr-tabs>

    <fr-dialog id="load-dialog" v-model="loadOpen" title="Load a recipe" closable>
      <fr-stack>
        <fr-text variant="body2" muted>Loading a recipe replaces what is in the form.</fr-text>
        <fr-file-field
            id="load-file"
            v-model="file"
            label="Recipe file"
            accept=".json,application/json"
            @update:model-value="loadFile"
        />
        <fr-textarea id="paste-json" v-model="pasted" label="Or paste the recipe JSON" rows="4"/>
        <fr-alert v-if="loadError" id="load-error" color="danger" size="small">{{ loadError }}</fr-alert>
      </fr-stack>
      <template #actions>
        <fr-btn id="load-pasted" label="Load pasted JSON" :disabled="!pasted.trim()" @click="loadPasted"/>
      </template>
    </fr-dialog>
  </fr-page>
  </fr-field-defaults-provider>
</template>

<script>
import {
  FrAlert,
  FrBtn,
  FrCard,
  FrCodeBlock,
  FrCol,
  FrDialog,
  FrFieldDefaultsProvider,
  FrFileField,
  FrIconBtn,
  FrInline,
  FrPage,
  FrRow,
  FrSelect,
  FrStack,
  FrTabs,
  FrText,
  FrTextarea,
  FrTextField,
} from "@feral-auth/vue-components";
import RecipeProblems from "@/components/recipe-editor/RecipeProblems.vue";
import recipesApi from "@/api/recipes-api";
import { recipeDraftStorageKey } from "@/utils/constants";
import {
  draftFromRecipe,
  emptyDraft,
  emptyIngredient,
  emptyStep,
  fieldIdFor,
  fileNameFor,
  parseRecipeJson,
  recipeFromDraft,
  recipeToJson,
  timeKinds,
  unitSuggestions,
} from "@/utils/recipe-draft";

/** The draft kept from the last visit, or a new one when there is none or it can't be read. */
function storedDraft() {
  try {
    const stored = JSON.parse(localStorage.getItem(recipeDraftStorageKey));
    if (stored && typeof stored === 'object' && Array.isArray(stored.ingredients)) {
      // A draft kept from before a field was added gets that field, empty
      return { ...emptyDraft(), ...stored };
    }
  } catch {
    // A draft that can't be read is lost: start a new one
  }
  return emptyDraft();
}

export default {
  name: 'RecipeEditorPage',

  components: {
    FrAlert,
    FrBtn,
    FrCard,
    FrCodeBlock,
    FrCol,
    FrDialog,
    FrFieldDefaultsProvider,
    FrFileField,
    FrIconBtn,
    FrInline,
    FrPage,
    FrRow,
    FrSelect,
    FrStack,
    FrTabs,
    FrText,
    FrTextarea,
    FrTextField,
    RecipeProblems,
  },

  data() {
    return {
      draft: storedDraft(),
      tab: 'form',
      loadOpen: false,
      file: null,
      pasted: '',
      loadError: '',
      json: '',
      result: null,
      checkError: '',
      checking: false,
      copied: false,
      timeKinds,
      unitSuggestions,
      times: [
        { key: 'prep', label: 'Prep time' },
        { key: 'cook', label: 'Cook time' },
      ],
      nutrients: [
        { key: 'calories', label: 'Calories' },
        { key: 'fats', label: 'Fats (g)' },
        { key: 'carbohydrates', label: 'Carbohydrates (g)' },
        { key: 'sugars', label: 'Sugars (g)' },
        { key: 'protein', label: 'Protein (g)' },
      ],
    };
  },

  computed: {
    /** The file the recipe was loaded from, or else the one its name gives. */
    fileName() {
      return this.draft.fileName || fileNameFor(this.draft.recipeName);
    },

    /** The first problem for each form field, by the field's id. */
    problemsByField() {
      const byField = {};
      for (const problem of this.result?.problems ?? []) {
        const id = fieldIdFor(problem.path);
        if (id && !byField[id]) {
          byField[id] = problem;
        }
      }
      return byField;
    },
  },

  watch: {
    // Kept on every change, so a reload or a closed tab loses nothing
    draft: {
      deep: true,
      handler(draft) {
        localStorage.setItem(recipeDraftStorageKey, JSON.stringify(draft));
      },
    },
  },

  methods: {
    emptyIngredient,
    emptyStep,

    /** An error shows under its field as an error, and a warning as a hint. */
    feedback(fieldId) {
      const problem = this.problemsByField[fieldId];
      if (!problem) {
        return {};
      }
      return problem.severity === 'error'
        ? { error: problem.message }
        : { hint: problem.message, persistentHint: true };
    },

    resetOutput() {
      this.json = '';
      this.result = null;
      this.checkError = '';
    },

    clearDraft() {
      this.draft = emptyDraft();
      this.file = null;
      this.pasted = '';
      this.loadError = '';
      this.resetOutput();
      this.tab = 'form';
    },

    openLoad() {
      this.file = null;
      this.pasted = '';
      this.loadError = '';
      this.loadOpen = true;
    },

    /** Loads a recipe file's text, from the file `fileName`, or pasted (''). Closes the dialog. */
    loadRecipeText(text, fileName) {
      try {
        this.draft = { ...draftFromRecipe(parseRecipeJson(text)), fileName };
      } catch (err) {
        this.loadError = err.message;
        return;
      }
      this.loadError = '';
      this.resetOutput();
      this.loadOpen = false;
      this.tab = 'form';
    },

    async loadFile(file) {
      const chosen = Array.isArray(file) ? file[0] : file;
      if (!chosen) {
        return;
      }
      this.loadRecipeText(await chosen.text(), chosen.name);
    },

    loadPasted() {
      this.loadRecipeText(this.pasted, '');
    },

    async check() {
      const recipe = recipeFromDraft(this.draft);
      this.json = recipeToJson(recipe);
      this.checking = true;
      try {
        this.result = await recipesApi.validateRecipe(recipe, this.draft.fileName || undefined);
        this.checkError = '';
      } catch (err) {
        this.result = null;
        this.checkError = err.status
          ? `Could not check this recipe: recipes-service answered ${err.status}.`
          : 'Could not check this recipe: recipes-service did not answer.';
      } finally {
        this.checking = false;
      }
    },

    async convert() {
      this.tab = 'json';
      await this.check();
    },

    /** Shows the form and puts the cursor in the field the problem names. */
    async goToField(fieldId) {
      this.tab = 'form';
      await this.$nextTick();
      const field = document.getElementById(fieldId);
      if (field) {
        field.scrollIntoView({ block: 'center' });
        field.focus();
      }
    },

    async copyJson() {
      await navigator.clipboard.writeText(this.json);
      this.copied = true;
      setTimeout(() => { this.copied = false; }, 2000);
    },

    downloadJson() {
      const url = URL.createObjectURL(new Blob([`${this.json}\n`], { type: 'application/json' }));
      const link = document.createElement('a');
      link.href = url;
      link.download = this.fileName;
      link.click();
      URL.revokeObjectURL(url);
    },
  },
}
</script>
