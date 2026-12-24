/**
 * Whether text is an http or https address. A recipe's source is shown as a
 * link only when it is: any other kind of address (`javascript:`) could run
 * something when clicked.
 */
export function isWebAddress(text) {
    try {
        return ['http:', 'https:'].includes(new URL(text).protocol);
    } catch {
        return false;
    }
}
