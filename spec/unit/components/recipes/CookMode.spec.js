import { flushPromises } from '@vue/test-utils';
import { createPinia } from 'pinia';
import { mountWithPlugins } from '../../../helpers/mount';
import CookMode from '@/components/recipes/CookMode.vue';
import { useTimersStore } from '@/store/timers';

const recipe = {
    recipeId: 'stew',
    recipeName: 'Beef Stew',
    ingredients: [{ name: 'Beef', quantity: { value: 2, kind: 'pounds' } }],
    steps: [{ text: 'Chop.' }, { text: 'Brown.' }, { text: 'Simmer.' }],
};

describe('CookMode', () => {
    let wrapper;

    // Mounted closed, then opened, as the page does. Ticks and closing come
    // back as props, as v-model would bring them
    async function openCookMode(tickedSteps = [], shown = recipe) {
        wrapper = mountWithPlugins(CookMode, {
            global: { plugins: [createPinia()] },
            props: {
                recipe: shown,
                tickedSteps,
                'onUpdate:tickedSteps': steps => wrapper.setProps({ tickedSteps: steps }),
                'onUpdate:modelValue': modelValue => wrapper.setProps({ modelValue }),
            },
        });
        await wrapper.setProps({ modelValue: true });
        await flushPromises();
    }

    // The dialog is on <body>, outside the wrapper
    const stepShown = () => document.querySelector('.cook-mode-step').textContent.trim();
    const button = text => [...document.querySelectorAll('.v-dialog button')].find(element => element.textContent.trim() === text);
    const press = async (text) => {
        button(text).click();
        await flushPromises();
    };
    const pressKey = async (key, modifiers = {}) => {
        window.dispatchEvent(new KeyboardEvent('keydown', { key, ...modifiers }));
        await flushPromises();
    };

    beforeEach(() => sessionStorage.clear());

    afterEach(() => wrapper.unmount());

    it('starts at the first step, with nowhere to go back to', async () => {
        await openCookMode();

        expect(stepShown()).toBe('Chop.');
        expect(document.querySelector('.v-dialog').textContent).toContain('Step 1 of 3');
        expect(button('Back').disabled).toBe(true);
    });

    it('ticks each step off on Next, and unticks none on Back', async () => {
        await openCookMode();

        await press('Next');
        expect(stepShown()).toBe('Brown.');
        expect(wrapper.props('tickedSteps')).toEqual([0]);

        await press('Back');
        expect(stepShown()).toBe('Chop.');
        expect(wrapper.props('tickedSteps')).toEqual([0]);

        // Not ticked twice
        await press('Next');
        expect(wrapper.props('tickedSteps')).toEqual([0]);
    });

    it('ticks the last step and closes on Done', async () => {
        await openCookMode([0, 1]);

        expect(button('Next')).toBeUndefined();
        await press('Done');

        expect(wrapper.props('tickedSteps')).toEqual([0, 1, 2]);
        expect(wrapper.props('modelValue')).toBe(false);
    });

    it.each([
        ['the first step not ticked', [0], 'Brown.'],
        ['a step skipped earlier', [0, 2], 'Brown.'],
        ['the last step when all are ticked', [0, 1, 2], 'Simmer.'],
    ])('opens at %s', async (_, tickedSteps, step) => {
        await openCookMode(tickedSteps);

        expect(stepShown()).toBe(step);
    });

    it('moves with the arrow keys, but does not finish with them', async () => {
        await openCookMode();

        await pressKey('ArrowLeft');
        expect(stepShown()).toBe('Chop.');
        await pressKey('ArrowRight');
        await pressKey('ArrowRight');
        await pressKey('ArrowRight');
        expect(stepShown()).toBe('Simmer.');
        expect(wrapper.props('modelValue')).toBe(true);
        expect(wrapper.props('tickedSteps')).toEqual([0, 1]);

        await pressKey('ArrowLeft');
        expect(stepShown()).toBe('Brown.');
    });

    it('leaves the browser its own shortcuts, and the keys alone once closed', async () => {
        await openCookMode();

        await pressKey('ArrowRight', { altKey: true });
        expect(wrapper.props('tickedSteps')).toEqual([]);

        await wrapper.setProps({ modelValue: false });
        await pressKey('ArrowRight');
        expect(wrapper.props('tickedSteps')).toEqual([]);
    });

    it("offers a timer for each time in the step shown, and starts it for that step", async () => {
        const steps = [{ text: 'Chop.' }, { text: 'Fry 2 minutes, then simmer 10-15 minutes.' }];
        await openCookMode([], { ...recipe, steps });
        const offers = () => [...document.querySelectorAll('[aria-label^="Start a timer"]')];
        expect(offers()).toEqual([]);

        await press('Next');
        expect(offers().map(offer => offer.textContent.trim())).toEqual(['2 minutes', '10-15 minutes']);
        await press('10-15 minutes');

        expect(useTimersStore().timers).toMatchObject([
            { recipeId: 'stew', recipeName: 'Beef Stew', step: 2, text: '10-15 minutes', extraSeconds: 300 },
        ]);
        // One at a time for each, shown in the dialog with the warning
        expect(offers().map(offer => offer.disabled)).toEqual([false, true]);
        expect(document.querySelector('.v-dialog .timer-list').textContent).toContain('Beef Stew, step 2');
        expect(document.querySelector('.v-dialog').textContent).toContain('may not ring on a locked phone');
    });

    it('takes the timers over from the app while it is open', async () => {
        await openCookMode();
        expect(useTimersStore().shownInCookMode).toBe(true);

        await wrapper.setProps({ modelValue: false });
        expect(useTimersStore().shownInCookMode).toBe(false);
    });

    it('passes on the ingredients ticked in it', async () => {
        await openCookMode();

        wrapper.findComponent({ name: 'IngredientsList' }).vm.$emit('update:ticked', [0]);

        expect(wrapper.emitted('update:tickedIngredients')).toEqual([[[0]]]);
    });
});
