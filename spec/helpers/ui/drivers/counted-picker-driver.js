import { expectNotEmpty, expectTexts, expectThat, expectValue } from './assertions';

// An option reads "soup (3)"
const optionFor = value => new RegExp(`^${value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')} \\(\\d+\\)$`);

/**
 * A picker whose options each say how many recipes have them, as Playwright sees
 * it: Keywords on the recipe list, and Ingredients on "What can I make?", by its
 * `name`. What a choice does to the page is the page driver's to check.
 */
export function createCountedPickerDriver(page, name) {
    const picker = page.getByRole('combobox', { name, exact: true });
    const options = page.getByRole('listbox').getByRole('option');
    const chips = page.locator('.v-autocomplete .v-chip');

    return {
        async choose(values) {
            for (const value of values) {
                const what = `choosing "${value}" in ${name}`;

                await picker.fill(value);
                await options.filter({ hasText: optionFor(value) }).click();
                // Ready for the next one
                await expectValue(picker, '', what);
            }
            await page.keyboard.press('Escape');
        },

        async remove(values) {
            for (const value of values) {
                await chips.filter({ has: page.getByText(value, { exact: true }) }).getByRole('button').click();
            }
            await expectTexts(chips, [], `removing ${values.join(', ')}`);
        },

        async holds(values) {
            await expectTexts(chips, values, `keeping ${values.join(', ')}`);
        },

        /** `counted` is every `{ value, count }`, in the order to offer them. */
        async offers(counted) {
            const what = `opening the ${name} picker`;
            const expected = counted.map(({ value, count }) => `${value} (${count})`);

            await picker.click();
            await expectNotEmpty(options, what);
            // A long menu renders only the options near the top
            const offered = (await options.allTextContents()).map(text => text.trim());

            expectThat(
                offered.length > 1 && offered.every((text, i) => text === expected[i]),
                `the options to start ${expected.slice(0, offered.length).join(', ')}`,
                offered.join(', '),
                what,
            );
        },
    };
}
