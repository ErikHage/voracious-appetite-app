import { expectCount, expectHidden, expectText, expectVisible } from './assertions';

const CLOCK = /^(\d+:)?\d?\d:\d\d$/;

/** The timers as Playwright sees them, on a page or in cook mode over it. */
export function createTimersDriver(page) {
    const list = page.getByRole('list', { name: 'Timers', exact: true });
    const timers = list.getByRole('listitem');

    async function showsOneFor(recipe, step, what) {
        await expectCount(timers, 1, what);
        await expectVisible(timers.getByText(`${recipe.name}, step ${step}`, { exact: true }), what);
    }

    return {
        /** The browser's clock runs as usual until `letPass`. */
        async controlTime() {
            await page.clock.install();
        },

        async letPass(minutes) {
            await page.clock.fastForward(minutes * 60_000);
        },

        async isRunning(recipe, step) {
            const what = `running a timer for step ${step} of recipe "${recipe.name}"`;

            await showsOneFor(recipe, step, what);
            await expectText(timers.getByRole('timer'), CLOCK, what);
        },

        async isRinging(recipe, step) {
            const what = `ringing for step ${step} of recipe "${recipe.name}"`;

            await showsOneFor(recipe, step, what);
            await expectText(timers.getByRole('alert'), "Time's up", what);
        },

        async runOn(offer) {
            await timers.getByRole('button', { name: offer, exact: true }).click();
        },

        async dismiss() {
            await timers.getByRole('button', { name: 'Dismiss', exact: true }).click();
        },

        async showsNone() {
            await expectHidden(list, 'showing no timers');
        },
    };
}
