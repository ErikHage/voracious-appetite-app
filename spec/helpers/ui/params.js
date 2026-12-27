import { optional, required } from '@feral-auth/ts-simple-dsl';

/**
 * Parameter declarations shared across the page and component objects, so
 * every one asks the same question with the same word.
 */

/** The name a spec gives something, to refer to it in a later step. */
export const alias = () => required();

/** What a step should do, e.g. `expect: succeeds | is rejected`. A typo fails at parse time. */
export const outcome = (...values) => required().allowedValues(...values);

/** The screen a page is opened on, `desktop | phone`. Defaults to desktop. */
export const screen = () => optional().allowedValues('desktop', 'phone').withDefault('desktop');

/** A scale the recipe page offers, `1 | 2 | 3`. A typo fails at parse time. */
export const scaleFactor = () => required().allowedValues('1', '2', '3');

/** A button on the recipe page that shows only an icon, by its name. A typo fails at parse time. */
export const iconButton = () => required().allowedValues('Share', 'Print', 'Copy as text');

/** One of the dashboard's lists of recipes, by its title. A typo fails at parse time. */
export const recipeList = () => required().allowedValues('Favourites', 'Recently viewed');

/** An item's place in a list, counting from 1. */
export const position = () => required().allowedValues('1', '2', '3');

/** Places in a list, counting from 1, as `1` or `1, 2`, or `none`. `positionsIn` reads it. */
export const positions = () => required();

export const positionsIn = text => (text === 'none' ? [] : text.split(',').map(Number));
