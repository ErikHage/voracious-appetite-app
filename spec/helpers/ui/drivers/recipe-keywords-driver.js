import { expectNotEmpty, expectTexts, expectThat, expectValue } from './assertions';

// An option reads "soup (3)"
const optionFor = keyword => new RegExp(`^${keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')} \\(\\d+\\)$`);

/**
 * The keyword picker, as Playwright sees it. What the keywords do to the list
 * is the recipes page driver's to check.
 */
export function createRecipeKeywordsDriver(page) {
    const picker = page.getByRole('combobox', { name: 'Keywords', exact: true });
    const options = page.getByRole('listbox').getByRole('option');
    const chips = page.locator('.v-autocomplete .v-chip');

    return {
        async choose(keywords) {
            for (const keyword of keywords) {
                const what = `choosing the keyword "${keyword}"`;

                await picker.fill(keyword);
                await options.filter({ hasText: optionFor(keyword) }).click();
                // Ready for the next one
                await expectValue(picker, '', what);
            }
            await page.keyboard.press('Escape');
        },

        async remove(keywords) {
            for (const keyword of keywords) {
                await chips.filter({ has: page.getByText(keyword, { exact: true }) }).getByRole('button').click();
            }
            await expectTexts(chips, [], `removing the keywords ${keywords.join(', ')}`);
        },

        async holds(keywords) {
            await expectTexts(chips, keywords, `keeping the keywords ${keywords.join(', ')}`);
        },

        /** `counted` is every `{ keyword, count }`, in the order to offer them. */
        async offers(counted) {
            const what = 'opening the keyword picker';
            const expected = counted.map(({ keyword, count }) => `${keyword} (${count})`);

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
