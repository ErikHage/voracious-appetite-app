/**
 * A card on a recipe's page, found by its title. A card has no role, but its
 * title is a level-2 heading. So this is the `.fr-card` that holds the
 * heading whose name is exactly `title`. No card on the page holds another.
 */
export const cardTitled = (page, title) => page.getByRole('main').locator('.fr-card')
    .filter({ has: page.getByRole('heading', { level: 2, name: title, exact: true }) });

/** Each row of a card's table, as `[header or first cell, ...cells]` text, trimmed. */
export async function rowTexts(card) {
    return Promise.all((await card.getByRole('row').all()).map(async row => (
        await row.locator('th, td').allTextContents()).map(text => text.trim())));
}
