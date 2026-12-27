import measurements from "@/utils/measurements";

/**
 * Adds up the amounts of one ingredient, for the shopping list. Only units
 * that convert exactly are added: a volume to a volume, ounces to pounds. The
 * rest sit side by side, as in "1 1/2 cups + 2 sticks".
 */

// Each unit in its measure's smallest. Grams are not among the weights: ounces
// are no round number of them
const units = {
    teaspoons: { measure: 'volume', size: 1 },
    tablespoons: { measure: 'volume', size: 3 },
    'fluid ounces': { measure: 'volume', size: 6 },
    cups: { measure: 'volume', size: 48 },
    pints: { measure: 'volume', size: 96 },
    quarts: { measure: 'volume', size: 192 },
    gallons: { measure: 'volume', size: 768 },
    ounces: { measure: 'weight', size: 1 },
    pounds: { measure: 'weight', size: 16 },
};

// What a total of several units is written in, the largest first. `steps` are
// the parts of the unit it may be written in
const writtenIn = {
    volume: [
        { kind: 'cups', steps: [1 / 4, 1 / 3] },
        { kind: 'tablespoons', steps: [1] },
        { kind: 'teaspoons' },
    ],
    weight: [
        { kind: 'pounds', steps: [1 / 2] },
        { kind: 'ounces' },
    ],
};

const TINY = 1e-6;

// The nearest eighth or third, or null when neither is near. Recipes write 1/3
// as 0.33
function nearestPart(value) {
    const [nearest] = [8, 3]
        .map(parts => ({ parts, count: Math.round(value * parts) }))
        .map(part => ({ ...part, off: Math.abs(part.count / part.parts - value) }))
        .sort((a, b) => a.off - b.off);
    return nearest.off <= 0.02 ? nearest : null;
}

function exact(value) {
    const part = nearestPart(value);
    return part ? part.count / part.parts : value;
}

/** `1.5` is `1 1/2`. A number that is near no eighth or third keeps two decimals. */
export function fractionText(value) {
    const part = nearestPart(value);
    if (!part || part.count === 0) {
        return String(Math.round(value * 100) / 100);
    }

    const whole = Math.floor(part.count / part.parts);
    let [top, bottom] = [part.count % part.parts, part.parts];
    while (top > 0 && top % 2 === 0 && bottom % 2 === 0) {
        [top, bottom] = [top / 2, bottom / 2];
    }
    return [whole > 0 && whole, top > 0 && `${top}/${bottom}`].filter(Boolean).join(' ');
}

// A total in the smallest unit, as amounts of the larger ones: 54 teaspoons is
// 1 cup and 2 tablespoons
function spread(total, measure) {
    let left = total;
    return writtenIn[measure].map(({ kind, steps }) => {
        const inUnit = left / units[kind].size;
        const value = steps
            ? Math.max(...steps.map(step => Math.floor(inUnit / step + TINY) * step))
            : inUnit;
        left -= value * units[kind].size;
        return { kind, value };
    }).filter(({ value }) => value > TINY);
}

/**
 * The total of `quantities` (`{ kind, value }` each) in words. Amounts of one
 * unit stay in it, unless their total is no plain fraction of it: 1/3 cup and
 * 1/4 cup are 1/2 cup and a bit. Empty when none has an amount, as for salt to taste.
 */
export function totalText(quantities) {
    const byMeasure = new Map();
    quantities.filter(({ value }) => value > 0).forEach(({ kind, value }) => {
        const measure = units[kind]?.measure ?? kind;
        const totals = byMeasure.get(measure) ?? new Map();
        totals.set(kind, (totals.get(kind) ?? 0) + exact(value));
        byMeasure.set(measure, totals);
    });

    return [...byMeasure].flatMap(([measure, totals]) => {
        const amounts = [...totals].map(([kind, value]) => ({ kind, value }));
        const staysInUnit = amounts.length === 1 && (!units[amounts[0].kind] || nearestPart(amounts[0].value));
        return staysInUnit
            ? amounts
            : spread(amounts.reduce((sum, { kind, value }) => sum + value * units[kind].size, 0), measure);
    })
        .map(({ kind, value }) => `${fractionText(value)} ${measurements.mapMeasurementKind(kind)}`.trim())
        .join(' + ');
}
