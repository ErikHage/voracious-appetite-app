/**
 * Keeps the screen awake between `start()` and `stop()`.
 *
 * The browser drops the lock whenever the tab is hidden, so it is asked for
 * again when the tab is back. A browser that has no wake lock, or refuses it
 * (to save battery, say), leaves the screen to sleep as usual: nothing here
 * throws.
 */
export function createWakeLock() {
    let wanted = false;
    let lock = null;

    async function acquire() {
        if (!wanted || document.visibilityState !== 'visible') {
            return;
        }
        try {
            const acquired = await navigator.wakeLock?.request('screen');
            // Stopped while the browser was answering, or asked twice
            if (!wanted || (lock && !lock.released)) {
                await acquired?.release();
            } else {
                lock = acquired ?? null;
            }
        } catch {
            // Refused: the screen sleeps as usual
        }
    }

    return {
        async start() {
            if (wanted) {
                return;
            }
            wanted = true;
            document.addEventListener('visibilitychange', acquire);
            await acquire();
        },

        async stop() {
            wanted = false;
            document.removeEventListener('visibilitychange', acquire);
            const held = lock;
            lock = null;
            await held?.release().catch(() => {});
        },
    };
}
