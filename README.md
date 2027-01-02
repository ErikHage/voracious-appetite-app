# voracious-appetite-app

## Running locally

Run these from Git Bash. `recipes-service` must be checked out next to this project at `../recipes-service`, with a `.env` that has `GITHUB_API_TOKEN` in it.

```sh
./start-voracious-appetite.sh   # starts recipes-service (port 3000) and the app (port 5175)
./stop-voracious-appetite.sh    # stops both
```

`npm install` needs an npm login that can read the private `@feral-auth` packages.

The app is served at http://localhost:5175/apps/voracious-appetite/. Logs are written to `.run/`.

`npm run dev` starts the app alone. It uses the service on port 3000 too, never the live one.

## Dashboard

**Surprise me** opens a random recipe, never the same one twice in a row. **Favourites** and **Recently viewed** (the last 8) are listed once there are some. Both are kept in the browser's `localStorage`, so they don't follow you to another device.

## The recipe list

**Keywords** narrows the list to the recipes that have every keyword chosen, and match the search too. Each keyword shows how many recipes have it, most used first. The choice lasts for the visit. It needs a recipes-service that sends `keywords` in `GET /recipes`; with an older one the list works, but the picker is empty.

**Favourites only** narrows the list, and a search in it, to the recipes with a heart. It lasts for the visit, as the search does.

## What can I make?

Choose the ingredients you have, and it lists the recipes that use any of them. Those that use the most come first, then those that need the fewest others: "Uses 3 of 3, needs 4 more".

- **An optional ingredient** counts when you choose it, but never as missing. It needs a recipes-service that sends `optionalIngredientNames`; with an older one it counts as missing.
- **Salt, black pepper and water** never count as missing, so they can't be chosen. The names are in `src/utils/what-can-i-make.js`.
- **Names match exactly.** `Butter` doesn't find peanut butter, and `Unsalted Butter` is a choice of its own.
- **The choice lasts for the visit.** It is not a pantry that the app remembers.

It needs a recipes-service that sends `ingredientNames` in `GET /recipes`; with an older one there is nothing to choose.

## Shopping list

The cart on a recipe's Ingredients card puts them on the list, at the scale shown. The list keeps a copy, so it needs no signal once it is open, and later changes to the recipe don't reach it. Adding the same recipe again replaces its copy. The list is kept in the browser.

- **It adds up only what converts exactly:** volumes with volumes, and ounces with pounds. The rest sit side by side: "Butter: 1 1/2 cups + 2 sticks". An amount of 0 isn't shown. The rules are in `src/utils/shopping-amounts.js`.
- **Water is left out.** Of an ingredient's notes, only "optional" is shown, and only when every recipe that has it says so.
- **You can** tick lines off, which moves them to the bottom, add your own items, remove a line or a whole recipe, and clear it all.
- **Share** sends a link, by a phone's share sheet or as a copy. It has the recipes' ids and scales and your own items, and the device that opens it loads the recipes. If it has a list already, it asks whether to add to that or replace it. The two lists are separate after that: ticks aren't shared, and lines you removed come back.
- **Copy as text** copies what isn't ticked off.

## A recipe's page

- **Scale** shows the recipe at 1×, 2× or 3×, as soon as one is chosen. The address keeps it (`?scale=2`), for a reload or a bookmark.
- **The heart** adds the recipe to your favourites, or removes it.
- **Share** (the share icon) opens a phone's share sheet with a link to the recipe at the scale shown. A computer copies the link.
- **Print** (the printer icon) prints a one-page sheet: the name, times, yield, ingredients and steps, at the scale shown. The browser's own print command gives the same sheet. **Include when printing**, on the nutrition card, adds a line of nutrition, and is remembered.
- **Copy as text** (the copy icon) copies what the sheet would print, as plain text.
- **Ticks** on the ingredients and steps last until the browser tab is closed, or **Clear ticks**. They also go when an ingredient's name or a step's text has been edited since.
- **Cook** opens cook mode: one step at a time in large text, with the ingredients, and the screen kept awake. **Next**, or the right arrow key, ticks the step off. It opens again at the first step not ticked.
- **Timers** start in cook mode, from the times written in a step: "10-15 minutes" rings at 10, then offers 5 more. Each shows on every page, survives a reload, and chimes until dismissed. The page must stay open with the screen on. Times over 4 hours get none.
- **Source** shows where a recipe came from, as a link when it has one. It is optional, and recipes-service must be a version that sends it.

## Recipe editor

The **Recipe editor** page (`/recipe-editor`, in the drawer) writes the recipe JSON files in the `my-recipes` repo. Fill in the form, or use **Load** to open a recipe file or paste its JSON. A recipe loaded from a file keeps that file name, for the check and for Download, even when its name gives another. **Convert to JSON** builds the file and checks it at recipes-service's `POST /recipes/validate` against `my-recipes/STANDARDS.md`. Copy or download the file, then commit it to `my-recipes` yourself: the page saves nothing. The form keeps its draft in the browser's `localStorage` until **Clear**.
