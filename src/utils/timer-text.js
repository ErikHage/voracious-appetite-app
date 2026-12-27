/** What a timer has left, as a clock shows it: `4:05`, or `1:04:05`. */
export function clockText(seconds) {
    const parts = [Math.floor(seconds / 60) % 60, seconds % 60];
    const hours = Math.floor(seconds / 3600);
    const [first, ...others] = hours > 0 ? [hours, ...parts] : parts;
    return [first, ...others.map(part => String(part).padStart(2, '0'))].join(':');
}

/** The rest of a range, as its button offers it: "5 more minutes". */
export function moreText(seconds) {
    const [size, unit] = [[3600, 'hour'], [60, 'minute'], [1, 'second']].find(([each]) => seconds % each === 0);
    const count = seconds / size;
    return `${count} more ${unit}${count === 1 ? '' : 's'}`;
}
