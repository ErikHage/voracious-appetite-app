/**
 * Finds the times written in a recipe's step that a timer can count:
 * "simmer 10-15 minutes", "chill for an hour".
 */

// A browser tab can't be trusted to ring after longer than this
const LONGEST = 4 * 60 * 60;

const FRACTIONS = { '¼': 1 / 4, '½': 1 / 2, '¾': 3 / 4, '⅓': 1 / 3, '⅔': 2 / 3 };
const WORDS = {
    a: 1, an: 1, another: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9,
    ten: 10, fifteen: 15, twenty: 20, thirty: 30, forty: 40, sixty: 60, ninety: 90,
};

const NUMBER = [
    String.raw`\d+\s+\d+/\d+`, // 1 1/2
    String.raw`\d*\s*[¼½¾⅓⅔]`, // 1 ½
    String.raw`\d+/\d+`,
    String.raw`\d+(?:\.\d+)?`,
    String.raw`half(?=\s+an?\s+hour)`,
    ...Object.keys(WORDS).sort((a, b) => b.length - a.length).map(word => String.raw`${word}\b`),
].join('|');
const UNIT = '(?:hours?|hrs?|minutes?|mins?|seconds?|secs?)';
// What may stand between the number and its unit: "1 full minute", "8 more minutes", "half an hour"
const FILLER = String.raw`(?:[\s-]+(?:full|more|additional|an?))*[\s-]*`;

const TIME = new RegExp(
    String.raw`(?<![\w./])(?<low>${NUMBER})(?:(?:${FILLER}(?<lowUnit>${UNIT}))?\s*(?:-|–|—|\bto\b|\bor\b)\s*(?<high>${NUMBER}))?`
    + String.raw`${FILLER}(?<unit>${UNIT})\b`
    + String.raw`(?:\s*(?:,|and)?\s*(?<rest>\d+)\s*(?<restUnit>minutes?|mins?|seconds?|secs?)\b)?`,
    'gi',
);

// "The last 3 minutes" and "30 minutes before it's done" count back from an
// end that isn't known, and "the 45 minute mark" is a moment, not a wait.
// "Cool 10 minutes before serving" is a wait
const COUNTS_BACK = /\b(?:last|final)\s*$/i;
const NOT_A_WAIT = /^\s*(?:mark\b|before (?:it|they|the end)\b)/i;

function numberIn(text) {
    const word = text.toLowerCase();
    if (word === 'half') {
        return 1 / 2;
    }
    if (WORDS[word]) {
        return WORDS[word];
    }
    return word.replace(/[¼½¾⅓⅔]/, fraction => ` ${FRACTIONS[fraction]}`).trim().split(/\s+/)
        .map(part => part.split('/').map(Number))
        .reduce((sum, [top, bottom = 1]) => sum + top / bottom, 0);
}

function secondsIn(number, unit) {
    const perUnit = { h: 3600, m: 60, s: 1 }[unit[0].toLowerCase()];
    return Math.round(numberIn(number) * perUnit);
}

/**
 * The times in a step, in order, each once: `{ text, seconds, extraSeconds }`.
 * A range counts to its low end, and `extraSeconds` is the rest of it.
 */
export function stepTimes(stepText) {
    const times = [];
    for (const match of stepText.matchAll(TIME)) {
        const { low, lowUnit, high, unit, rest, restUnit } = match.groups;
        const text = match[0].trim();
        // "A second tortilla", not a wait of one second
        const isOrdinal = /^s/i.test(unit) && !/\d/.test(text);
        if (isOrdinal || COUNTS_BACK.test(stepText.slice(0, match.index)) || NOT_A_WAIT.test(stepText.slice(match.index + match[0].length))) {
            continue;
        }
        // "1 hour 15 minutes"
        const more = rest ? secondsIn(rest, restUnit) : 0;
        const seconds = secondsIn(low, lowUnit ?? unit) + (high ? 0 : more);
        const extraSeconds = high ? Math.max(secondsIn(high, unit) + more - seconds, 0) : 0;
        if (seconds > 0 && seconds <= LONGEST && !times.some(time => time.text === text)) {
            times.push({ text, seconds, extraSeconds });
        }
    }
    return times;
}
