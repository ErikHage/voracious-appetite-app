/**
 * A list of choices kept for this visit only, in sessionStorage. An empty one
 * is not kept.
 */
export function loadSessionList(key) {
    try {
        const saved = JSON.parse(sessionStorage.getItem(key));
        return Array.isArray(saved) ? saved : [];
    } catch {
        // Not ours, or cut short: the same as none
        return [];
    }
}

export function saveSessionList(key, list) {
    if (list.length > 0) {
        sessionStorage.setItem(key, JSON.stringify(list));
    } else {
        sessionStorage.removeItem(key);
    }
}
