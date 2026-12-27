import { defineStore } from 'pinia';

// The tab's own storage, not localStorage: the timers survive a reload, and
// two tabs don't both ring for the same one
const STORAGE_KEY = 'voracious-appetite.timers';

// A tab brought back later than this after a timer ended doesn't ring for it
const FORGET_AFTER = 60 * 60 * 1000;

function savedTimers() {
    try {
        const timers = JSON.parse(sessionStorage.getItem(STORAGE_KEY)) ?? [];
        return timers.filter(timer => timer.endsAt > Date.now() - FORGET_AFTER);
    } catch {
        // Nothing readable is saved, or the browser keeps no storage
        return [];
    }
}

const idOf = ({ recipeId, step, text }) => `${recipeId}/${step}/${text}`;

/**
 * The timers started from recipes' steps, wherever in the app the user is.
 * A timer holds when it ends, not what it has left, so that a reload or a
 * tab that slept doesn't slow it.
 */
export const useTimersStore = defineStore('timers', {
    state: () => ({
        // `{ id, recipeId, recipeName, step, text, extraSeconds, endsAt }`,
        // where `step` counts from 1
        timers: savedTimers(),
        // Moved on by `tick()`, which TimerBar calls
        now: Date.now(),
        // Cook mode shows them while it is open, in place of TimerBar, which
        // its dialog covers. Both would have a screen reader say each twice
        shownInCookMode: false,
    }),

    getters: {
        // What the app shows, the first to end first
        shownTimers: state => state.timers
            .map(timer => ({
                ...timer,
                secondsLeft: Math.max(Math.ceil((timer.endsAt - state.now) / 1000), 0),
                isRinging: timer.endsAt <= state.now,
            }))
            .sort((a, b) => a.endsAt - b.endsAt),

        isAnyRinging: state => state.timers.some(timer => timer.endsAt <= state.now),

        // Each time in a step has one timer, which can start again once it is gone
        hasTimer: state => timer => state.timers.some(({ id }) => id === idOf(timer)),
    },

    actions: {
        start({ recipeId, recipeName, step, text, seconds, extraSeconds }) {
            if (this.hasTimer({ recipeId, step, text })) {
                return;
            }
            this.tick();
            this.timers.push({
                id: idOf({ recipeId, step, text }),
                recipeId, recipeName, step, text, extraSeconds,
                endsAt: this.now + seconds * 1000,
            });
            this.save();
        },

        // The rest of a range, counted from now. It is offered once
        startRest(id) {
            const timer = this.timers.find(each => each.id === id);
            this.tick();
            timer.endsAt = this.now + timer.extraSeconds * 1000;
            timer.extraSeconds = 0;
            this.save();
        },

        remove(id) {
            this.timers = this.timers.filter(timer => timer.id !== id);
            this.save();
        },

        tick() {
            this.now = Date.now();
        },

        save() {
            try {
                sessionStorage.setItem(STORAGE_KEY, JSON.stringify(this.timers));
            } catch {
                // No storage: the timers run until the page is left
            }
        },
    },
});
