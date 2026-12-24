import { createWakeLock } from '@/utils/wake-lock';

describe('wake lock', () => {
    let request;
    let visibility;

    const newLock = () => ({ released: false, release: vi.fn(async function release() { this.released = true; }) });
    const setVisibility = (state) => {
        visibility = state;
        document.dispatchEvent(new Event('visibilitychange'));
    };

    beforeEach(() => {
        visibility = 'visible';
        vi.spyOn(document, 'visibilityState', 'get').mockImplementation(() => visibility);
        request = vi.fn(async () => newLock());
        Object.defineProperty(navigator, 'wakeLock', { value: { request }, configurable: true });
    });

    afterEach(() => {
        vi.restoreAllMocks();
        delete navigator.wakeLock;
    });

    it('holds the screen from start to stop', async () => {
        const wakeLock = createWakeLock();

        await wakeLock.start();
        const held = await request.mock.results[0].value;
        expect(request).toHaveBeenCalledWith('screen');
        expect(held.release).not.toHaveBeenCalled();

        await wakeLock.stop();
        expect(held.release).toHaveBeenCalledOnce();
    });

    it('asks again when the tab is back, until stopped', async () => {
        const wakeLock = createWakeLock();
        await wakeLock.start();
        // The browser releases it when it hides the tab
        (await request.mock.results[0].value).released = true;

        setVisibility('hidden');
        expect(request).toHaveBeenCalledTimes(1);
        setVisibility('visible');
        expect(request).toHaveBeenCalledTimes(2);

        await wakeLock.stop();
        setVisibility('visible');
        expect(request).toHaveBeenCalledTimes(2);
    });

    it('lets go of a lock that arrives after it was stopped', async () => {
        const late = newLock();
        let answer;
        request.mockImplementation(() => new Promise((resolve) => { answer = resolve; }));
        const wakeLock = createWakeLock();

        const started = wakeLock.start();
        await wakeLock.stop();
        answer(late);
        await started;

        expect(late.release).toHaveBeenCalledOnce();
    });

    it('does nothing when the browser refuses', async () => {
        request.mockRejectedValue(new Error('NotAllowedError'));
        const wakeLock = createWakeLock();

        await expect(wakeLock.start()).resolves.toBeUndefined();
        await expect(wakeLock.stop()).resolves.toBeUndefined();
    });

    it('does nothing in a browser without one', async () => {
        delete navigator.wakeLock;
        const wakeLock = createWakeLock();

        await expect(wakeLock.start()).resolves.toBeUndefined();
        await expect(wakeLock.stop()).resolves.toBeUndefined();
    });
});
