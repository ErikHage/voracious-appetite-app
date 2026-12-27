/** The scales recipes-service takes. */
export const scales = [1, 2, 3];

/** The scale in a recipe page's address, `?scale=2`. One that isn't valid, or none, is 1. */
export function scaleIn(query) {
    return scales.find(scale => String(scale) === query.scale) ?? 1;
}

/** An address's query with that scale in it. 1x is the plain address. */
export function withScale(query, scale) {
    const changed = { ...query, scale: String(scale) };
    if (scale === 1) {
        delete changed.scale;
    }
    return changed;
}
