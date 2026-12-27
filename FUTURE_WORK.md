# Future work

## To check

- **Two recipe corrections were judgments.** Cook from them, or compare them with the original recipe:
  - Sugar cookies: 1/4 teaspoon of salt, where the recipe said 1/4 cup.
  - Crumb cake: 2.5 teaspoons of baking powder, which the steps used but the ingredients left out.
- **Timers on a real phone.** The chime should be heard over a kitchen, and the phone should buzz. An iPhone set to
  silent may mute it.
- **Share on a real phone.** It should open the phone's share sheet, not copy the link.
- **Printing** on a real printer, on A4, and from a browser other than Chrome.

## Recipe sources

The recipes in `my-recipes` have no `source` yet. The Recipe editor has the fields, and `STANDARDS.md`
the rules.

## Planned features

Agreed on 2026-12-27, in the order to build them. Each one ships alone, on its own branch, with unit tests,
UI tests and a changelog entry. Remove its section here when it ships.

What the app saves (the shopping list, choices) stays in the browser's
`localStorage`. There is no login, so nothing follows a user between devices.

A new button on a recipe's page (Add to shopping list) is an icon with a tooltip and a label for screen
readers, as the heart, Share, Print and Copy as text are. Only Cook has its word.

### 12. Share the shopping list

- **Share sends a link or plain text.** The link carries the recipes' ids, their scales and the user's own items,
  and the other device fetches the recipes. When it has a list already, it asks whether to replace it or add to
  it. After that the two lists are separate: ticks don't sync, and removed lines come back.
