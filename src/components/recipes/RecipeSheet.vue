<template>
  <!-- What a recipe's page prints, by its Print button or the browser's own
       print command. On <body>, beside the app, so that printing can hide
       everything else there, an open dialog too. Never shown on screen.
       Plain markup, not Fr* components: paper has no theme -->
  <teleport to="body">
    <article class="recipe-sheet">
      <h1>{{ recipe.recipeName }}</h1>
      <p v-if="facts.length > 0" class="recipe-sheet__facts">
        <span v-for="fact in facts" :key="fact.label"><strong>{{ fact.label }}:</strong> {{ fact.text }}</span>
      </p>
      <h2>Ingredients</h2>
      <ul>
        <li v-for="(ingredient, index) in recipe.ingredients" :key="index">
          <strong>{{ amountOf(ingredient) }}</strong> {{ ingredient.name }}<em v-if="ingredient.notes">, {{ ingredient.notes }}</em>
        </li>
      </ul>
      <h2>Steps</h2>
      <ol>
        <li v-for="(step, index) in recipe.steps" :key="index">{{ step.text }}</li>
      </ol>
      <p v-if="nutritionLine" class="recipe-sheet__nutrition">{{ nutritionLine }}</p>
      <p v-if="sourceText" class="recipe-sheet__source">Source: {{ sourceText }}</p>
    </article>
  </teleport>
</template>

<script>
import measurements from "@/utils/measurements";
import {nutritionText} from "@/utils/nutrition-text";

export default {
  name: "RecipeSheet",

  props: {
    // The recipe as shown, so already scaled
    recipe: {
      type: Object,
      required: true,
    },
    scale: {
      type: Number,
      default: 1,
    },
    // Whether to print the nutrition, which is left out to save room
    withNutrition: {
      type: Boolean,
      default: false,
    },
  },

  computed: {
    // Only what the recipe gives, and the scale only when it isn't 1
    facts() {
      const { prep, cook, yield: yields } = this.recipe;
      const facts = [['Prep', prep], ['Cook', cook], ['Yield', yields]]
          .filter(([, amount]) => amount)
          .map(([label, amount]) => ({ label, text: `${amount.value} ${amount.kind}` }));

      return this.scale === 1 ? facts : [...facts, { label: 'Scale', text: `${this.scale}×` }];
    },

    nutritionLine() {
      return this.withNutrition ? nutritionText(this.recipe.nutrition) : '';
    },

    // The address in full, as nobody can click paper
    sourceText() {
      const { name, url } = this.recipe.source ?? {};
      return name && url ? `${name}, ${url}` : name;
    },
  },

  methods: {
    amountOf({ quantity }) {
      return `${quantity.value} ${measurements.mapMeasurementKind(quantity.kind)}`.trim();
    },
  },
}
</script>

<!-- Not scoped: it hides what is beside the sheet. Only while there is a
     sheet, so every other page prints as it did -->
<style>
.recipe-sheet {
  display: none;
}

@media print {
  body:has(> .recipe-sheet) > :not(.recipe-sheet) {
    display: none !important;
  }

  /* The dark theme's background, which a browser can be told to print */
  html:has(> body > .recipe-sheet),
  body:has(> .recipe-sheet) {
    background: #fff !important;
  }

  .recipe-sheet {
    display: block;
    color: #000;
    background: #fff;
    font-family: Roboto, sans-serif;
    font-size: 11pt;
    line-height: 1.4;
  }

  .recipe-sheet h1 {
    margin: 0 0 4pt;
    font-size: 20pt;
    line-height: 1.2;
  }

  .recipe-sheet h2 {
    margin: 12pt 0 4pt;
    padding-bottom: 2pt;
    border-bottom: 1px solid #000;
    font-size: 13pt;
    break-after: avoid;
  }

  .recipe-sheet__facts {
    display: flex;
    flex-wrap: wrap;
    gap: 0 18pt;
    margin: 0;
  }

  .recipe-sheet ul,
  .recipe-sheet ol {
    margin: 0;
    padding-left: 18pt;
  }

  .recipe-sheet ul {
    columns: 2;
    column-gap: 24pt;
    list-style: disc;
  }

  .recipe-sheet ol {
    list-style: decimal;
  }

  .recipe-sheet li {
    break-inside: avoid;
  }

  .recipe-sheet__nutrition,
  .recipe-sheet__source {
    margin: 12pt 0 0;
    font-size: 9pt;
    overflow-wrap: anywhere;
  }

  .recipe-sheet__nutrition + .recipe-sheet__source {
    margin-top: 3pt;
  }

  .recipe-sheet ol li + li {
    margin-top: 3pt;
  }
}
</style>
