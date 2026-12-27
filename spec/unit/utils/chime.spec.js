import { createChime } from '@/utils/chime';

describe('chime', () => {
    let tones;
    let state;
    let chime;

    beforeEach(() => {
        vi.useFakeTimers();
        tones = 0;
        state = 'running';
        const node = () => ({ connect: next => next });
        vi.stubGlobal('AudioContext', class {
            currentTime = 0;
            destination = node();
            get state() { return state; }
            async resume() { state = 'running'; }
            createGain() {
                return { ...node(), gain: { setValueAtTime() {}, exponentialRampToValueAtTime() {} } };
            }
            createOscillator() {
                return { ...node(), frequency: {}, start() { tones += 1; }, stop() {} };
            }
        });
        navigator.vibrate = vi.fn();
        chime = createChime();
    });

    afterEach(() => {
        chime.stop();
        vi.useRealTimers();
        vi.unstubAllGlobals();
        delete navigator.vibrate;
    });

    it('beeps and buzzes until stopped', async () => {
        await chime.unlock();

        chime.start();
        expect(tones).toBe(3);
        vi.advanceTimersByTime(4000);
        expect(tones).toBe(9);
        expect(navigator.vibrate).toHaveBeenCalledTimes(3);

        chime.stop();
        vi.advanceTimersByTime(10_000);
        expect(tones).toBe(9);
        expect(navigator.vibrate).toHaveBeenLastCalledWith(0);
    });

    it('beeps once at a time when started twice', async () => {
        await chime.unlock();

        chime.start();
        chime.start();

        expect(tones).toBe(3);
    });

    it('is silent until a press unlocks the sound, then heard', async () => {
        state = 'suspended';
        chime.start();
        vi.advanceTimersByTime(2000);
        expect(tones).toBe(0);

        await chime.unlock();
        vi.advanceTimersByTime(2000);
        expect(tones).toBe(3);
    });

    it('stays silent in a browser with no sound or vibration', async () => {
        vi.stubGlobal('AudioContext', undefined);
        delete navigator.vibrate;

        await chime.unlock();
        chime.start();
        chime.stop();

        expect(tones).toBe(0);
    });
});
