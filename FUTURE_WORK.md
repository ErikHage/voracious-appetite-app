# Future work

## Recipe sources

The recipes in `my-recipes` have no `source` yet. The Recipe editor has the fields, and `STANDARDS.md`
the rules. Deploy recipes-service first: an older one reports `source` as a key to remove.

## To check

- **Two recipe corrections were judgments.** Cook from them, or compare them with the original recipe:
  - Sugar cookies: 1/4 teaspoon of salt, where the recipe said 1/4 cup.
  - Crumb cake: 2.5 teaspoons of baking powder, which the steps used but the ingredients left out.
- **Cook mode on a real phone.** The screen should stay on while it is open.
- **Printing** on a real printer, on A4, and from a browser other than Chrome.

## Feature ideas

The features marked * save or share a recipe's id. They need a recipes-service whose `recipeId` is the
UUID in the recipe's file, which an edit does not change. Deploy that version first. An older one sends
the file's git SHA, so what they save or share breaks at the next edit.

- **Step timers,** started from the times written in a step, in cook mode.
- **Keyword filters** on the recipe list. The service sends keywords only inside its search text today.
- **Favourites and recently viewed,*** kept in the browser.
- **Shopping list*** over several recipes. Adding up amounts in different units is the hard part.
- **Copy a recipe as text, or share a link*** to it at the chosen scale.
- **"What can I make?":** find recipes by ingredient. The service's list has no ingredients today.
- **Surprise me:** a random recipe, from the dashboard.
- **Nutrition on the printed sheet,** as a choice.
