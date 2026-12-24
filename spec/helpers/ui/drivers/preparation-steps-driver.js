import { expectCount, expectEach, expectNotEmpty, expectTexts } from './assertions';
import { cardTitled } from './cards';
import { createTicks } from './ticks';

/** The "Steps" card on a recipe's page, as Playwright sees it. */
export function createPreparationStepsDriver(page) {
    const card = cardTitled(page, 'Steps');
    const steps = card.getByRole('listitem');
    const ticks = createTicks(card.getByRole('checkbox'), steps.locator('label'));

    return {
        async numbersSteps() {
            const what = 'numbering the recipe\'s steps';

            // Waits for the recipe to load before reading the card
            await expectNotEmpty(steps, what);
            const texts = (await steps.allTextContents()).map(text => text.trim());

            // Numbered means an ordered list; the browser draws the numbers
            await expectCount(card.locator('ol > li'), texts.length, what);
            expectEach(texts, text => text !== '', 'worded', what);
        },

        /** `scaledSteps` are the texts the service sent at the new scale. */
        async showsScaled(recipe, scaledSteps) {
            await expectTexts(steps, scaledSteps, `showing the steps of recipe "${recipe.name}" scaled`);
        },

        async tick(position) {
            await ticks.tick(position, `ticking off step ${position}`);
        },

        async areTicked(positions) {
            await ticks.areTicked(positions, 'the steps ticked off');
        },
    };
}
