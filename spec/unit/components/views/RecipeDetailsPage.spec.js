import { createTestingPinia } from '@pinia/testing';
import { flushPromises } from '@vue/test-utils';
import { createRouter, createMemoryHistory } from 'vue-router';
import { mountWithPlugins } from '../../../helpers/mount';
import RecipeDetailsPage from '@/components/views/RecipeDetailsPage.vue';
import { useCommonStore } from '@/store';
import { useSavedRecipesStore } from '@/store/saved-recipes';
import { useShoppingListStore } from '@/store/shopping-list';
import { recipeText } from '@/utils/recipe-text';

const toast = vi.hoisted(() => ({ success: vi.fn(), danger: vi.fn() }));
vi.mock('@feral-auth/vue-components', async importOriginal => ({ ...await importOriginal(), useToast: () => toast }));

const recipe = {
    recipeId: '42',
    recipeName: 'Beef Stew',
    keywords: ['comfort', 'winter'],
    prep: { value: 20, kind: 'minutes' },
    cook: { value: 2, kind: 'hours' },
    yield: { value: 6, kind: 'servings' },
    nutrition: { calories: 450 },
    ingredients: [{ name: 'beef', quantity: { value: 2, kind: 'pounds' } }],
    steps: [{ text: 'Brown the beef.' }],
};

async function mountPage(selectedRecipe, state = {}, { path = '/recipes/42', scaling } = {}) {
    const router = createRouter({
        history: createMemoryHistory(),
        routes: [
            { path: '/recipes', name: 'recipes-list', component: { render: () => null } },
            { path: '/recipes/:recipeId', name: 'recipe-details', component: { render: () => null } },
        ],
    });
    router.push(path);
    await router.isReady();

    const pinia = createTestingPinia({ initialState: { common: { selectedRecipe, ...state } } });
    // How the store answers a scale chosen, from the first load on
    if (scaling) {
        const store = useCommonStore(pinia);
        store.scaleSelectedRecipe.mockImplementation(async (id, scale) => scaling(store, scale));
    }
    const wrapper = mountWithPlugins(RecipeDetailsPage, {
        global: { plugins: [pinia, router] },
    });
    await flushPromises();
    return { wrapper, router, store: useCommonStore(pinia) };
}

describe('RecipeDetailsPage', () => {
    beforeEach(() => {
        sessionStorage.clear();
        localStorage.clear();
    });

    it('loads the recipe from the route id on mount', async () => {
        const { store } = await mountPage(null);

        expect(store.loadSelectedRecipe).toHaveBeenCalledWith('42');
    });

    it('loads the next recipe when the route moves to another one', async () => {
        const { store, router } = await mountPage(recipe);

        await router.push('/recipes/43');
        await flushPromises();

        expect(store.loadSelectedRecipe).toHaveBeenLastCalledWith('43');
    });

    it('shows a skeleton loader until the recipe is loaded', async () => {
        const { wrapper } = await mountPage(null);

        expect(wrapper.find('.fr-skeleton').exists()).toBe(true);
        expect(wrapper.find('h1').exists()).toBe(false);
    });

    it('says when the recipe was not found, in place of the skeleton', async () => {
        const { wrapper } = await mountPage(null, { selectedRecipeError: 'not-found' });

        expect(wrapper.find('.fr-alert').text()).toContain('Recipe not found');
        expect(wrapper.find('.fr-skeleton').exists()).toBe(false);
    });

    it('says when the recipe could not be loaded for another reason', async () => {
        const { wrapper } = await mountPage(null, { selectedRecipeError: 'failed' });

        expect(wrapper.find('.fr-alert').text()).toContain('Unable to load this recipe');
        expect(wrapper.find('.fr-skeleton').exists()).toBe(false);
    });

    it('shows the recipe name, keywords and sections once loaded', async () => {
        const { wrapper } = await mountPage(recipe);

        expect(wrapper.find('h1').text()).toBe('Beef Stew');
        expect(wrapper.find('.recipe-keywords').text()).toBe('comfort, winter');
        expect(wrapper.text()).toContain('Time and Yield');
        expect(wrapper.text()).toContain('Nutritional Information');
        expect(wrapper.text()).toContain('Ingredients');
        expect(wrapper.text()).toContain('Brown the beef.');
    });

    it.each([[[]], [undefined]])('omits the keywords when they are %s', async (keywords) => {
        const { wrapper } = await mountPage({ ...recipe, keywords });

        expect(wrapper.find('.recipe-keywords').exists()).toBe(false);
    });

    it('shows the source only of a recipe that has one', async () => {
        const { wrapper } = await mountPage(recipe);
        expect(wrapper.find('.recipe-source').exists()).toBe(false);

        const { wrapper: sourced } = await mountPage({ ...recipe, source: { name: 'Grandma' } });
        expect(sourced.find('.recipe-source').text()).toBe('Source: Grandma');
    });

    it('prints its sheet at the scale shown, from the Print button', async () => {
        const print = vi.spyOn(window, 'print').mockImplementation(() => {});
        const { wrapper } = await mountPage(recipe, { selectedRecipeScale: 2 });

        await wrapper.find('button[aria-label="Print"]').trigger('click');

        expect(print).toHaveBeenCalledOnce();
        expect(wrapper.findComponent({ name: 'RecipeSheet' }).props()).toEqual({ recipe, scale: 2, withNutrition: false });
        print.mockRestore();
    });

    it('remembers whether to print the nutrition, until it is turned off', async () => {
        const nutrition = wrapper => wrapper.findComponent({ name: 'NutritionInfo' });
        const printsIt = wrapper => wrapper.findComponent({ name: 'RecipeSheet' }).props('withNutrition');
        const { wrapper } = await mountPage(recipe);

        nutrition(wrapper).vm.$emit('update:printed', true);
        await flushPromises();
        expect(printsIt(wrapper)).toBe(true);
        wrapper.unmount();

        const { wrapper: reopened } = await mountPage(recipe);
        expect(nutrition(reopened).props('printed')).toBe(true);
        expect(printsIt(reopened)).toBe(true);
        nutrition(reopened).vm.$emit('update:printed', false);
        await flushPromises();
        reopened.unmount();

        const { wrapper: again } = await mountPage(recipe);
        expect(printsIt(again)).toBe(false);
    });

    describe('the scale in the address', () => {
        const works = (store, scale) => { store.selectedRecipeScale = scale; };
        const fails = (store) => { store.selectedRecipeScaleError = 'failed'; };
        // A navigation outlasts a flush of promises
        const addressIs = (router, path) => vi.waitFor(() => expect(router.currentRoute.value.fullPath).toBe(path));
        const scaleShown = wrapper => wrapper.findComponent({ name: 'FrSelect' }).props('modelValue');
        const choose = async (wrapper, scale) => {
            wrapper.findComponent({ name: 'FrSelect' }).vm.$emit('update:modelValue', scale);
            await flushPromises();
        };

        it('is the one the recipe opens at', async () => {
            const { wrapper, router, store } = await mountPage(recipe, {}, { path: '/recipes/42?scale=2', scaling: works });

            expect(store.scaleSelectedRecipe.mock.calls).toEqual([['42', 2]]);
            expect(scaleShown(wrapper)).toBe(2);
            await addressIs(router, '/recipes/42?scale=2');
        });

        it.each(['4', '0', '1.5', 'two', '', '1'])('of "%s" opens it at 1x, and is taken out', async (scale) => {
            const { wrapper, router, store } = await mountPage(recipe, {}, { path: `/recipes/42?scale=${scale}`, scaling: works });

            expect(store.scaleSelectedRecipe).not.toHaveBeenCalled();
            expect(scaleShown(wrapper)).toBe(1);
            await addressIs(router, '/recipes/42');
        });

        it('follows the scale chosen, and leaves nothing to go back through', async () => {
            const { wrapper, router } = await mountPage(recipe, {}, { scaling: works });
            const replace = vi.spyOn(router, 'replace');

            await choose(wrapper, 3);
            await addressIs(router, '/recipes/42?scale=3');
            await choose(wrapper, 1);
            await addressIs(router, '/recipes/42');

            expect(replace).toHaveBeenCalledTimes(2);
        });

        it('goes back to the scale shown when scaling fails', async () => {
            const { wrapper, router } = await mountPage(recipe, {}, { path: '/recipes/42?scale=2', scaling: fails });

            expect(scaleShown(wrapper)).toBe(1);
            await addressIs(router, '/recipes/42');
            expect(wrapper.find('.fr-alert').text()).toContain('Unable to scale this recipe');
        });

        it('scales the recipe when only it changes, as by a pick of the same recipe', async () => {
            const { wrapper, router, store } = await mountPage(recipe, {}, { path: '/recipes/42?scale=2', scaling: works });

            await router.push('/recipes/42');
            await flushPromises();

            expect(store.scaleSelectedRecipe).toHaveBeenLastCalledWith('42', 1);
            expect(scaleShown(wrapper)).toBe(1);
        });

        it('is left alone by a scale that answers once another recipe is open', async () => {
            let answer;
            const slow = () => new Promise((resolve) => { answer = resolve; });
            const { wrapper, router, store } = await mountPage(recipe, {}, { scaling: slow });
            await choose(wrapper, 2);
            await router.push('/recipes/43');
            await flushPromises();

            store.selectedRecipeScale = 2;
            answer();
            await flushPromises();

            await addressIs(router, '/recipes/43');
            expect(scaleShown(wrapper)).toBe(1);
        });
    });

    describe('Share', () => {
        const link = `${window.location.origin}/recipes/42?scale=2`;
        let writeText;

        beforeEach(() => {
            vi.clearAllMocks();
            writeText = vi.fn().mockResolvedValue();
            Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
        });

        afterEach(() => {
            delete navigator.share;
            vi.unstubAllGlobals();
            vi.restoreAllMocks();
        });

        // `share` is the browser's own, where it has one
        async function pressShare({ share, touch }) {
            if (share) {
                navigator.share = share;
            }
            vi.stubGlobal('matchMedia', query => ({
                matches: touch && query === '(pointer: coarse)', addEventListener() {}, removeEventListener() {},
            }));
            const { wrapper } = await mountPage(recipe, { selectedRecipeScale: 2 });
            await wrapper.find('button[aria-label="Share"]').trigger('click');
            await flushPromises();
        }

        it("opens a phone's share sheet, with the scale shown in the link", async () => {
            const share = vi.fn().mockResolvedValue();

            await pressShare({ share, touch: true });

            expect(share).toHaveBeenCalledWith({ title: 'Beef Stew', url: link });
            expect(writeText).not.toHaveBeenCalled();
        });

        it.each([
            ['a phone with no share sheet', { touch: true }],
            ['a computer, even with one', { share: vi.fn(), touch: false }],
        ])('copies the link on %s, and says so', async (_, device) => {
            await pressShare(device);

            expect(writeText).toHaveBeenCalledWith(link);
            expect(toast.success).toHaveBeenCalledWith('Link copied');
        });

        it('does nothing more when the share sheet is closed', async () => {
            await pressShare({ share: vi.fn().mockRejectedValue(new DOMException('closed', 'AbortError')), touch: true });

            expect(writeText).not.toHaveBeenCalled();
            expect(toast.danger).not.toHaveBeenCalled();
        });

        it('copies the link when the share sheet fails', async () => {
            vi.spyOn(console, 'error').mockImplementation(() => {});

            await pressShare({ share: vi.fn().mockRejectedValue(new DOMException('no', 'NotAllowedError')), touch: true });

            expect(toast.success).toHaveBeenCalledWith('Link copied');
        });

        it('says so when the browser refuses the clipboard', async () => {
            vi.spyOn(console, 'error').mockImplementation(() => {});
            writeText.mockRejectedValue(new Error('denied'));

            await pressShare({ touch: false });

            expect(toast.danger).toHaveBeenCalledWith('Unable to copy the link');
        });
    });

    describe('the heart', () => {
        it.each([
            ['Add to favourites', 'mdi-heart-outline', []],
            ['Remove from favourites', 'mdi-heart', ['42']],
        ])('is named "%s", and does it', async (label, icon, favourites) => {
            const { wrapper } = await mountPage(recipe);
            const saved = useSavedRecipesStore();
            saved.favourites = favourites;
            await flushPromises();
            const heart = wrapper.find(`button[aria-label="${label}"]`);
            expect(heart.find('i').classes()).toContain(icon);

            await heart.trigger('click');

            expect(saved.toggleFavourite).toHaveBeenCalledWith('42');
        });
    });

    describe('Add to shopping list', () => {
        const cart = wrapper => wrapper.find('button[aria-label="Add to shopping list"]');

        it.each([
            ['Added to the shopping list', []],
            ['Updated on the shopping list', [{ recipeId: '42', recipeName: 'Beef Stew', scale: 1, ingredients: [] }]],
        ])('adds the recipe at the scale shown, and says "%s"', async (message, recipes) => {
            toast.success.mockClear();
            const { wrapper } = await mountPage(recipe, { selectedRecipeScale: 2 });
            const list = useShoppingListStore();
            list.recipes = recipes;

            await cart(wrapper).trigger('click');

            expect(list.addRecipe).toHaveBeenCalledWith(recipe, 2);
            expect(toast.success).toHaveBeenCalledWith(message);
        });

        it('is not offered for a recipe with no ingredients', async () => {
            const { wrapper } = await mountPage({ ...recipe, ingredients: [] });

            expect(cart(wrapper).exists()).toBe(false);
        });
    });

    it('notes the recipe as viewed, once it has loaded', async () => {
        await mountPage(recipe);
        expect(useSavedRecipesStore().noteViewed.mock.calls).toEqual([['42']]);

        await mountPage(null, { selectedRecipeError: 'not-found' });
        expect(useSavedRecipesStore().noteViewed).not.toHaveBeenCalled();
    });

    describe('Copy as text', () => {
        beforeEach(() => {
            toast.success.mockClear();
            toast.danger.mockClear();
        });

        const copyWith = async (writeText, state = {}) => {
            Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
            const { wrapper } = await mountPage(recipe, state);
            return { wrapper, press: async () => {
                await wrapper.find('button[aria-label="Copy as text"]').trigger('click');
                await flushPromises();
            } };
        };

        it('copies what the sheet would print, and says so', async () => {
            const writeText = vi.fn().mockResolvedValue();
            const { wrapper, press } = await copyWith(writeText, { selectedRecipeScale: 2 });
            wrapper.findComponent({ name: 'NutritionInfo' }).vm.$emit('update:printed', true);

            await press();

            expect(writeText).toHaveBeenCalledWith(recipeText(recipe, { scale: 2, withNutrition: true }));
            expect(toast.success).toHaveBeenCalledWith('Recipe copied');
        });

        it('says so when the browser refuses', async () => {
            vi.spyOn(console, 'error').mockImplementation(() => {});
            const { press } = await copyWith(vi.fn().mockRejectedValue(new Error('denied')));

            await press();

            expect(toast.danger).toHaveBeenCalledWith('Unable to copy this recipe');
            expect(toast.success).not.toHaveBeenCalled();
            console.error.mockRestore();
        });
    });

    describe('cook mode', () => {
        const cookMode = wrapper => wrapper.findComponent({ name: 'CookMode' });
        const cookButton = wrapper => wrapper.findAll('button').find(button => button.text() === 'Cook');

        it('opens from the Cook button, and shares its ticks with the page', async () => {
            const { wrapper } = await mountPage(recipe);
            expect(cookMode(wrapper).props('modelValue')).toBe(false);

            await cookButton(wrapper).trigger('click');
            expect(cookMode(wrapper).props('modelValue')).toBe(true);
            cookMode(wrapper).vm.$emit('update:tickedSteps', [0]);
            cookMode(wrapper).vm.$emit('update:tickedIngredients', [0]);
            await flushPromises();

            expect(wrapper.findComponent({ name: 'PreparationStepsList' }).props('ticked')).toEqual([0]);
            expect(wrapper.findComponent({ name: 'IngredientsList' }).props('ticked')).toEqual([0]);
            wrapper.unmount();
        });

        it('is not offered for a recipe with no steps', async () => {
            const { wrapper } = await mountPage({ ...recipe, steps: [] });

            expect(cookButton(wrapper)).toBeUndefined();
        });
    });

    describe('ticks', () => {
        const ticked = wrapper => ({
            ingredients: wrapper.findComponent({ name: 'IngredientsList' }).props('ticked'),
            steps: wrapper.findComponent({ name: 'PreparationStepsList' }).props('ticked'),
        });
        const clearButton = wrapper => wrapper.findAll('button').find(button => button.text() === 'Clear ticks');
        const tickBoth = async (wrapper) => {
            wrapper.findComponent({ name: 'IngredientsList' }).vm.$emit('update:ticked', [0]);
            wrapper.findComponent({ name: 'PreparationStepsList' }).vm.$emit('update:ticked', [0]);
            await flushPromises();
        };

        it('are there again when the page is opened again', async () => {
            const { wrapper } = await mountPage(recipe);
            await tickBoth(wrapper);
            wrapper.unmount();

            const { wrapper: reopened } = await mountPage(recipe);

            expect(ticked(reopened)).toEqual({ ingredients: [0], steps: [0] });
        });

        it.each([
            ['an ingredient', { ingredients: [{ name: 'salt', quantity: { value: 1, kind: 'teaspoons' } }, ...recipe.ingredients] }],
            ['a step', { steps: [{ text: 'Heat the pan.' }, ...recipe.steps] }],
        ])('are gone once an edit has added %s, as they may stand beside something else', async (_, edit) => {
            const { wrapper } = await mountPage(recipe);
            await tickBoth(wrapper);
            wrapper.unmount();

            const { wrapper: reopened } = await mountPage({ ...recipe, ...edit });

            expect(ticked(reopened)).toEqual({ ingredients: [], steps: [] });
        });

        it('made on a scaled recipe are there when it opens again at 1x', async () => {
            const { wrapper, store } = await mountPage(recipe);
            store.selectedRecipe = { ...recipe, steps: [{ text: 'Brown the beef, all 4 pounds.' }] };
            await tickBoth(wrapper);
            wrapper.unmount();

            const { wrapper: reopened } = await mountPage(recipe);

            expect(ticked(reopened)).toEqual({ ingredients: [0], steps: [0] });
        });

        it('are cleared by one button, shown only while there are some', async () => {
            const { wrapper } = await mountPage(recipe);
            expect(clearButton(wrapper)).toBeUndefined();
            await tickBoth(wrapper);

            await clearButton(wrapper).trigger('click');

            expect(ticked(wrapper)).toEqual({ ingredients: [], steps: [] });
            expect(clearButton(wrapper)).toBeUndefined();
        });

        it('do not follow the reader to another recipe', async () => {
            const { wrapper, router } = await mountPage(recipe);
            await tickBoth(wrapper);

            await router.push('/recipes/43');
            await flushPromises();

            expect(ticked(wrapper)).toEqual({ ingredients: [], steps: [] });
        });
    });

    describe('scaling', () => {
        const scaleSelect = wrapper => wrapper.findComponent({ name: 'FrSelect' });
        const choose = async (wrapper, scale) => {
            scaleSelect(wrapper).vm.$emit('update:modelValue', scale);
            await flushPromises();
        };

        it('shows no scale select until the recipe is loaded', async () => {
            const { wrapper } = await mountPage(null);

            expect(scaleSelect(wrapper).exists()).toBe(false);
        });

        it('offers the scales 1, 2 and 3, starting at 1', async () => {
            const { wrapper } = await mountPage(recipe);

            expect(scaleSelect(wrapper).props('options')).toEqual([1, 2, 3]);
            expect(scaleSelect(wrapper).props('modelValue')).toBe(1);
            expect(scaleSelect(wrapper).props('label')).toBe('Scale');
        });

        it('loads the recipe again as soon as a scale is chosen', async () => {
            const { wrapper, store } = await mountPage(recipe);
            store.scaleSelectedRecipe.mockImplementation(async (id, scale) => {
                store.selectedRecipeScale = scale;
            });

            await choose(wrapper, 3);

            expect(store.scaleSelectedRecipe).toHaveBeenCalledWith('42', 3);
            expect(scaleSelect(wrapper).props('modelValue')).toBe(3);
        });

        it('sets the select back to the scale shown when the load fails', async () => {
            const { wrapper, store } = await mountPage(recipe, { selectedRecipeScale: 2 });
            store.scaleSelectedRecipe.mockImplementation(async () => {
                store.selectedRecipeScaleError = 'failed';
            });

            await choose(wrapper, 3);

            expect(scaleSelect(wrapper).props('modelValue')).toBe(2);
            expect(wrapper.find('.fr-alert').text()).toContain('Unable to scale this recipe');
            // The recipe stays shown
            expect(wrapper.find('h1').text()).toBe('Beef Stew');
        });

        it('shows the select as loading while a scaled load runs', async () => {
            const { wrapper } = await mountPage(recipe, { scalingStatus: 'loading' });

            expect(scaleSelect(wrapper).props('loading')).toBe(true);
        });

        it('keeps the scale chosen last while it loads, when an earlier one has answered', async () => {
            const { wrapper, store } = await mountPage(recipe);
            const answers = {};
            store.scaleSelectedRecipe.mockImplementation((id, scale) => {
                store.scalingStatus = 'loading';
                return new Promise((resolve) => { answers[scale] = resolve; });
            });
            await choose(wrapper, 2);
            await choose(wrapper, 3);

            answers[2]();
            await flushPromises();

            expect(scaleSelect(wrapper).props('modelValue')).toBe(3);
        });

        it('shows no scale error while none is set', async () => {
            const { wrapper } = await mountPage(recipe);

            expect(wrapper.find('.fr-alert').exists()).toBe(false);
        });

        it('opens the next recipe at 1x', async () => {
            const { wrapper, router } = await mountPage(recipe);
            await choose(wrapper, 2);

            await router.push('/recipes/43');
            await flushPromises();

            expect(scaleSelect(wrapper).props('modelValue')).toBe(1);
        });
    });
});
