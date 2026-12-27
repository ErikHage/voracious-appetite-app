// Three short beeps, this often, until stopped
const EVERY = 2000;
const BEEPS = [0, 0.25, 0.5];

/**
 * A sound that repeats between `start()` and `stop()`, with a buzz on a phone
 * that can.
 *
 * A browser lets a page make sound only once the user has pressed something
 * on it. `unlock()` is for those presses: without one, as after a reload, the
 * chime is silent until the next. A browser with no sound just stays silent.
 */
export function createChime() {
    let context = null;
    let repeat = null;

    function beep() {
        navigator.vibrate?.([200, 100, 200]);
        // A context still locked would save the beeps up and play them at once
        if (context?.state !== 'running') {
            return;
        }
        for (const delay of BEEPS) {
            const at = context.currentTime + delay;
            const tone = context.createOscillator();
            const volume = context.createGain();
            tone.frequency.value = 880;
            // Faded out, as a tone cut off clicks
            volume.gain.setValueAtTime(0.5, at);
            volume.gain.exponentialRampToValueAtTime(0.001, at + 0.2);
            tone.connect(volume).connect(context.destination);
            tone.start(at);
            tone.stop(at + 0.2);
        }
    }

    return {
        async unlock() {
            try {
                context ??= new AudioContext();
                // Also when the browser has paused it, as for a phone call
                if (context.state !== 'running') {
                    await context.resume();
                }
            } catch {
                // No sound here: the timer still shows that it has ended
            }
        },

        start() {
            if (repeat === null) {
                beep();
                repeat = setInterval(beep, EVERY);
            }
        },

        stop() {
            clearInterval(repeat);
            repeat = null;
            navigator.vibrate?.(0);
        },
    };
}
