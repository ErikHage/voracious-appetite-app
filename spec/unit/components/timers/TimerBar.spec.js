import { createPinia } from 'pinia';
import { flushPromises } from '@vue/test-utils';
import { mountWithPlugins } from '../../../helpers/mount';
import TimerBar from '@/components/timers/TimerBar.vue';
import { useTimersStore } from '@/store/timers';

const chime = vi.hoisted(() => ({ unlock: vi.fn(), start: vi.fn(), stop: vi.fn() }));
const wakeLock = vi.hoisted(() => ({ start: vi.fn(), stop: vi.fn() }));
vi.mock('@/utils/chime', () => ({ createChime: () => chime }));
vi.mock('@/utils/wake-lock', () => ({ createWakeLock: () => wakeLock }));

const simmer = { recipeId: 'stew', recipeName: 'Beef Stew', step: 3, text: '10-15 minutes', seconds: 600, extraSeconds: 300 };

describe('TimerBar', () => {
    let wrapper;
    let store;

    function mountBar() {
        const pinia = createPinia();
        store = useTimersStore(pinia);
        wrapper = mountWithPlugins(TimerBar, { global: { plugins: [pinia] } });
    }
    const pass = async (seconds) => {
        vi.advanceTimersByTime(seconds * 1000);
        await flushPromises();
    };
    const button = name => wrapper.findAll('button').find(each => (each.attributes('aria-label') ?? each.text()) === name);

    beforeEach(() => {
        vi.useFakeTimers();
        vi.clearAllMocks();
        sessionStorage.clear();
    });

    afterEach(() => {
        wrapper.unmount();
        vi.useRealTimers();
    });

    it('shows nothing with no timers', () => {
        mountBar();

        expect(wrapper.find('.timer-bar').exists()).toBe(false);
        expect(wakeLock.start).not.toHaveBeenCalled();
    });

    it('counts down, naming the recipe and step, with the screen kept awake', async () => {
        mountBar();
        store.start(simmer);
        await flushPromises();
        expect(wakeLock.start).toHaveBeenCalledOnce();

        await pass(61);

        expect(wrapper.find('li').text()).toContain('8:59');
        expect(wrapper.find('li').text()).toContain('Beef Stew, step 3');
        expect(chime.start).not.toHaveBeenCalled();
    });

    it('chimes until dismissed, then lets the screen sleep', async () => {
        mountBar();
        store.start(simmer);
        await flushPromises();
        await pass(600);

        expect(wrapper.find('[role="alert"]').text()).toBe("Time's up");
        expect(chime.start).toHaveBeenCalledOnce();
        expect(wakeLock.stop).not.toHaveBeenCalled();

        await button('Dismiss').trigger('click');

        expect(chime.stop).toHaveBeenCalledOnce();
        expect(wakeLock.stop).toHaveBeenCalledOnce();
        expect(wrapper.find('.timer-bar').exists()).toBe(false);
    });

    it('offers the rest of a range once it rings', async () => {
        mountBar();
        store.start(simmer);
        await flushPromises();
        await pass(600);

        await button('5 more minutes').trigger('click');

        expect(wrapper.find('li').text()).toContain('5:00');
        expect(chime.stop).toHaveBeenCalledOnce();

        await pass(300);
        expect(chime.start).toHaveBeenCalledTimes(2);
        expect(button('5 more minutes')).toBeUndefined();
    });

    it('leaves the timers to cook mode while that shows them, and still runs them', async () => {
        mountBar();
        store.start(simmer);
        store.shownInCookMode = true;
        await flushPromises();
        expect(wrapper.find('.timer-bar').exists()).toBe(false);

        await pass(600);

        expect(chime.start).toHaveBeenCalledOnce();
    });

    it('cancels a running timer', async () => {
        mountBar();
        store.start(simmer);
        await flushPromises();

        await button('Cancel the timer for Beef Stew, step 3').trigger('click');

        expect(store.timers).toEqual([]);
    });

    it('carries on after a reload, ringing at once for one that ended', async () => {
        mountBar();
        store.start(simmer);
        wrapper.unmount();
        vi.clearAllMocks();
        vi.advanceTimersByTime(600_000);

        mountBar();

        expect(wakeLock.start).toHaveBeenCalledOnce();
        expect(chime.start).toHaveBeenCalledOnce();
    });

    it('readies the sound on any press, until it is gone', () => {
        mountBar();

        window.dispatchEvent(new Event('click'));
        window.dispatchEvent(new Event('keydown'));
        expect(chime.unlock).toHaveBeenCalledTimes(2);

        wrapper.unmount();
        window.dispatchEvent(new Event('click'));
        expect(chime.unlock).toHaveBeenCalledTimes(2);
    });
});
