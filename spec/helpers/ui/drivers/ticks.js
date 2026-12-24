import { expectChecked, expectNotEmpty } from './assertions';

/**
 * The tick boxes of a list, as Playwright sees them, shared by the drivers of
 * the lists that have them. `boxes` finds one per item, in order, and
 * `labels` the text that names each. Positions count from 1, as a person would.
 */
export const createTicks = (boxes, labels) => ({
    /** By its text, which is the larger target, and what a cook would tap. */
    async tick(position, what) {
        await labels.nth(position - 1).click();
        await expectChecked(boxes.nth(position - 1), true, what);
    },

    /** Exactly the items at `positions` are ticked. */
    async areTicked(positions, what) {
        await expectNotEmpty(boxes, what);
        const count = await boxes.count();

        for (let position = 1; position <= count; position += 1) {
            await expectChecked(boxes.nth(position - 1), positions.includes(position), `${what}, at position ${position}`);
        }
    },
});
