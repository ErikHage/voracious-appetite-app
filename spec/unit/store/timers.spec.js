import { createPinia, setActivePinia } from 'pinia';
import { useTimersStore } from '@/store/timers';

const simmer = { recipeId: 'stew', recipeName: 'Beef Stew', step: 3, text: '10-15 minutes', seconds: 600, extraSeconds: 300 };
const rest = { recipeId: 'stew', recipeName: 'Beef Stew', step: 4, text: '5 minutes', seconds: 300, extraSeconds: 0 };

describe('timers store', () => {
    // As a page load makes it, reading what the last one saved
    const load = () => {
        setActivePinia(createPinia());
        return useTimersStore();
    };
    const pass = (store, seconds) => {
        vi.advanceTimersByTime(seconds * 1000);
        store.tick();
    };

    beforeEach(() => {
        vi.useFakeTimers();
        sessionStorage.clear();
    });

    afterEach(() => vi.useRealTimers());

    it('counts a timer down, then rings', () => {
        const store = load();
        store.start(simmer);

        pass(store, 599);
        expect(store.shownTimers).toMatchObject([{ recipeName: 'Beef Stew', step: 3, secondsLeft: 1, isRinging: false }]);
        expect(store.isAnyRinging).toBe(false);

        pass(store, 1);
        expect(store.shownTimers).toMatchObject([{ secondsLeft: 0, isRinging: true }]);
        expect(store.isAnyRinging).toBe(true);
    });

    it('runs the rest of a range from when it is asked for, once', () => {
        const store = load();
        store.start(simmer);
        pass(store, 660);

        store.startRest(store.timers[0].id);

        expect(store.shownTimers).toMatchObject([{ secondsLeft: 300, isRinging: false, extraSeconds: 0 }]);
    });

    it('runs several, the first to end first', () => {
        const store = load();
        store.start(simmer);
        store.start(rest);

        expect(store.shownTimers.map(({ step }) => step)).toEqual([4, 3]);
    });

    it('has one timer for each time in a step, until it is removed', () => {
        const store = load();
        store.start(simmer);
        pass(store, 100);
        store.start(simmer);
        expect(store.shownTimers).toMatchObject([{ secondsLeft: 500 }]);
        expect(store.hasTimer(simmer)).toBe(true);
        expect(store.hasTimer(rest)).toBe(false);

        store.remove(store.timers[0].id);
        expect(store.hasTimer(simmer)).toBe(false);
        store.start(simmer);
        expect(store.shownTimers).toMatchObject([{ secondsLeft: 600 }]);
    });

    it('keeps the timers over a reload, which takes no time off them', () => {
        load().start(simmer);
        vi.advanceTimersByTime(60_000);

        expect(load().shownTimers).toMatchObject([{ step: 3, secondsLeft: 540 }]);
    });

    it('does not bring back a removed timer', () => {
        const store = load();
        store.start(simmer);
        store.remove(store.timers[0].id);

        expect(load().timers).toEqual([]);
    });

    it('still rings after a reload for one that ended within the hour, and forgets an older one', () => {
        load().start(simmer);

        vi.advanceTimersByTime((600 + 3599) * 1000);
        expect(load().isAnyRinging).toBe(true);

        vi.advanceTimersByTime(1000);
        expect(load().timers).toEqual([]);
    });

    it('starts empty when what is saved cannot be read', () => {
        sessionStorage.setItem('voracious-appetite.timers', '{oops');

        expect(load().timers).toEqual([]);
    });

    it('runs without storage', () => {
        const setItem = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('full'); });
        const store = load();

        store.start(simmer);

        expect(store.timers).toHaveLength(1);
        setItem.mockRestore();
    });
});
