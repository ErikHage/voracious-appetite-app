# Future work

## To check

- **Two recipe corrections were judgments.** Cook from them, or compare them with the original recipe:
  - Sugar cookies: 1/4 teaspoon of salt, where the recipe said 1/4 cup.
  - Crumb cake: 2.5 teaspoons of baking powder, which the steps used but the ingredients left out.
- **Cook mode on a real phone.** The screen should stay on while it is open. Check this before building the
  step timers, which rely on it.
- **Printing** on a real printer, on A4, and from a browser other than Chrome.

## Recipe sources

The recipes in `my-recipes` have no `source` yet. The Recipe editor has the fields, and `STANDARDS.md`
the rules.

## Planned features

Agreed on 2026-12-27, in the order to build them. Each one ships alone, on its own branch, with unit tests,
UI tests and a changelog entry. Remove its section here when it ships.

What the app saves (favourites, recently viewed, the shopping list, choices) stays in the browser's
`localStorage`. There is no login, so nothing follows a user between devices.

### 1. Surprise me

A dashboard button that opens a random recipe, from all of them. Never the same one twice in a row.

### 2. Recipe page buttons

- **Cook keeps its icon and word,** as the page's main action.
- **Print becomes an icon with a tooltip.** So are the buttons added later: Copy, Share, the heart and Add to
  shopping list. A touch screen shows no tooltip, so each also has a label for screen readers.
- **Choosing a scale applies it at once.** The Scale button goes.

### 3. Nutrition on the printed sheet

An "Include when printing" checkbox on the Nutrition card. It is off at first, and remembered. The browser's own
print command follows it too. It prints as one line, labelled per serving, to help keep the sheet to one page.

### 4. Copy a recipe as text

The same content as the printed sheet, at the scale shown, without ticks. Nutrition is in it only when the
checkbox above is ticked. A short "Recipe copied" message confirms it.

### 5. Step timers

Started in cook mode, from the times written in a step.

- **A range** ("10-15 minutes") rings at the low end, then offers the rest ("5 more minutes").
- **Times in words** ("an hour", "one minute") get a timer. Vague ones ("a few minutes") don't.
- **Nothing over 4 hours,** as a browser tab can't be trusted that long.
- **Several can run at once,** each labelled with its recipe and step.
- **They keep going** when the step changes, cook mode closes or the recipe is left. They show anywhere in the
  app, survive a reload, and keep the screen awake while any runs.
- **Each chimes until dismissed,** and vibrates where the phone can.
- **The app says that a locked phone or a closed tab may not ring.**

### 6. Share a link to a recipe

- The scale goes in the address (`/recipes/<id>?scale=2`), and follows the scale chosen. A reload or a bookmark
  keeps it. A scale that isn't valid opens at 1x.
- Share opens the phone's share sheet where there is one, and copies the link elsewhere.

### 7. Favourites and recently viewed

- A heart on a recipe's page, and a "Favourites only" switch on the recipe list.
- The dashboard shows both lists. Recently viewed keeps the last 8.
- A recipe that no longer exists is dropped from them quietly.

### 8. Tidy keywords and ingredient names, in `my-recipes`

The user approves a list of merges before any file changes. The rule for names goes in `STANDARDS.md`.

- **Keywords:** merge plurals (`cookie`, `cookies`), capitals (`Thai`), typos (`asain`, `talapia`) and synonyms
  (`crockpot`, `slow cooker`).
- **Ingredients:** merge only names that mean the same (`All Purpose Flour` and `All-Purpose Flour`, `Egg` and
  `Eggs`). Keep real differences (`Kosher Salt` and `Salt`, `Unsalted Butter` and `Butter`).

recipes-service reads the recipes once a day, or when it starts.

### 9. Keywords and ingredient names in the recipe list, in recipes-service

`GET /recipes` gives each recipe's `keywords` and the names of its ingredients. It only adds fields, so the
app before this keeps working. Deploy it before the next two features ship.

### 10. Keyword filter

A searchable picker beside the search on the recipe list.

- It takes several keywords, and shows how many recipes each has, most used first.
- A recipe must have every keyword chosen, and match the search text too.
- The choice lasts for the visit, as the search does.

### 11. What can I make?

Its own page, linked from the drawer and the dashboard. The user picks ingredients they have. It is not a pantry
that the app remembers.

- Recipes that use the most of the picks come first, then those that need the fewest others. Each says so:
  "Uses 3 of 3, needs 4 more".
- Salt, pepper and water never count as missing.
- Names match exactly, so `Butter` doesn't find peanut butter. `Unsalted Butter` is a pick of its own.

### 12. Shopping list

- **Adding a recipe saves a copy of its ingredients,** at the scale shown, so that the open list needs no signal
  in a shop. Later edits to the recipe don't reach it. Adding the same recipe again replaces its entry.
- **It adds up only units that convert exactly:** volumes with volumes, and weights with weights. Others sit side
  by side on one line: "Butter: 1 1/2 cups + 2 sticks". It never turns cups into grams. An ingredient with no
  amount (value `0`) shows none.
- **The user can** tick lines, add their own items, remove a line or a whole recipe, and clear it all. They can't
  edit amounts.
- **It sorts by name,** with ticked lines at the bottom. Sorting by aisle needs data the recipes don't have.
- **Share sends a link or plain text.** The link carries the recipes' ids, their scales and the user's own items,
  and the other device fetches the recipes. When it has a list already, it asks whether to replace it or add to
  it. After that the two lists are separate: ticks don't sync, and removed lines come back.
