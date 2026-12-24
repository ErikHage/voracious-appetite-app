import { expect } from '@playwright/test';

/**
 * Low-level expectations shared by the drivers.
 *
 * This is the only file in the suite that imports `expect`. Specs and page
 * objects contain no assertions and no locators; the drivers express theirs
 * through these primitives.
 *
 * Every message says what was being done and what was expected, so a failing
 * run explains itself. Locator assertions retry until Playwright's timeout.
 */

const failureMessage = (what, expectation) => `${what}\n  expected: ${expectation}`;

export async function expectVisible(locator, what) {
    await expect(locator, failureMessage(what, `${locator} to be visible`)).toBeVisible();
}

/** Waits until the locator matches nothing visible, as a closed dialog. */
export async function expectHidden(locator, what) {
    await expect(locator, failureMessage(what, `${locator} to be hidden`)).toBeHidden();
}

/** Waits until the locator matches at least one visible element. */
export async function expectNotEmpty(locator, what) {
    await expect(locator.first(), failureMessage(what, `at least one ${locator}`)).toBeVisible();
}

/** `text` is a string to match exactly, or a RegExp. */
export async function expectText(locator, text, what) {
    await expect(locator, failureMessage(what, `${locator} to read ${text instanceof RegExp ? text : `"${text}"`}`))
        .toHaveText(text);
}

/** Waits until the locator matches one element per text, in order, each reading exactly that. */
export async function expectTexts(locator, texts, what) {
    await expect(locator, failureMessage(what, `${locator} to read ${JSON.stringify(texts)}`)).toHaveText(texts);
}

/** Retries until the locator reads anything but `text`. */
export async function expectNotText(locator, text, what) {
    await expect(locator, failureMessage(what, `${locator} to stop reading "${text}"`)).not.toHaveText(text);
}

/** `url` is a string to match exactly, or a RegExp. */
/** `value` is a string to match exactly, or a RegExp. */
export async function expectAttribute(locator, name, value, what) {
    await expect(locator, failureMessage(what, `${locator} to have ${name}="${value}"`))
        .toHaveAttribute(name, value);
}

/** `title` is a string to match exactly, or a RegExp. */
export async function expectTitle(page, title, what) {
    await expect(page, failureMessage(what, `the window to be titled ${title instanceof RegExp ? title : `"${title}"`}`))
        .toHaveTitle(title);
}

export async function expectUrl(page, url, what) {
    await expect(page, failureMessage(what, `the browser to be at ${url}`)).toHaveURL(url);
}

/** For form fields: what has been typed into one. */
export async function expectValue(locator, value, what) {
    await expect(locator, failureMessage(what, `${locator} to hold "${value}"`)).toHaveValue(value);
}

/** The field has the keyboard's focus. */
export async function expectFocused(locator, what) {
    await expect(locator, failureMessage(what, `${locator} to have the focus`)).toBeFocused();
}

/** For a checkbox: ticked, or not. */
export async function expectChecked(locator, checked, what) {
    await expect(locator, failureMessage(what, `${locator} to be ${checked ? 'ticked' : 'unticked'}`))
        .toBeChecked({ checked });
}

export async function expectCount(locator, count, what) {
    await expect(locator, failureMessage(what, `${locator} to match ${count} element(s)`)).toHaveCount(count);
}

export function expectEqual(actual, expected, what) {
    expect(actual, failureMessage(what, JSON.stringify(expected))).toEqual(expected);
}

/**
 * Every value passes `isOk`. Reports the first that doesn't, with its
 * position, rather than the whole list.
 */
export function expectEach(values, isOk, expectation, what) {
    const index = values.findIndex(value => !isOk(value));

    expectThat(
        index === -1,
        `every one of ${values.length} to be ${expectation}`,
        `${JSON.stringify(values[index])} at position ${index}`,
        what,
    );
}

/** Reports the first pair out of order rather than diffing the whole list. */
export function expectSorted(values, compare, what) {
    const index = values.findIndex((value, i) => i > 0 && compare(values[i - 1], value) > 0);

    expectThat(
        index === -1,
        `${values.length} values in sorted order`,
        `"${values[index - 1]}" comes before "${values[index]}" (positions ${index - 1} and ${index})`,
        what,
    );
}

/**
 * For conditions a driver has already worked out. `expectation` says, in
 * words, what should have been true, and `actual` what was found instead.
 */
export function expectThat(condition, expectation, actual, what) {
    expect(condition, `${failureMessage(what, expectation)}\n  actual:   ${actual}`).toBe(true);
}