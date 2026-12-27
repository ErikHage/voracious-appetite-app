/**
 * Every value in the lists and the number of lists that have it, as
 * `{ value, count }`: most used first, then by name. CountedPicker takes them.
 */
export function countValues(lists) {
    const counts = new Map();

    lists.forEach(list => new Set(list).forEach(value => {
        counts.set(value, (counts.get(value) ?? 0) + 1);
    }));

    return [...counts]
        .map(([value, count]) => ({ value, count }))
        .sort((a, b) => b.count - a.count || a.value.localeCompare(b.value));
}
