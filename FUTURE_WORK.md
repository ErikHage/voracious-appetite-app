# Future work

## Once npm access is back

- **Take `@feral-auth/vue-components` from npm again.** Today it is a local build of 1.6.0, committed
  at `vendor/feral-auth-vue-components-1.6.0.tgz`, because installing the private package needs an npm
  login. To go back:
  1. `npm install --save-exact @feral-auth/vue-components@1.6.0`, and delete `vendor/`.
  2. In the `Dockerfile`, remove `COPY vendor ./vendor`, and run `npm ci` with the token again:
     `RUN --mount=type=secret,id=npmrc,target=/app/.npmrc,required=true npm ci`.
  3. In `.github/workflows/docker-image.yml`, give the build step its secret again:
     `npmrc=//registry.npmjs.org/:_authToken=${{ secrets.NPM_TOKEN }}`.
  4. Remove the `*.tgz` line from `.gitattributes`, and the notes in the `README.md`, the
     `Dockerfile` and the workflow.

## Recipe sources

The recipes in `my-recipes` have no `source` yet. The Recipe editor has the fields, and `STANDARDS.md`
the rules. Deploy recipes-service first: an older one reports `source` as a key to remove.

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
