import { createPinia, setActivePinia } from 'pinia';
import { useCommonStore } from '@/store';
import recipesApi from '@/api/recipes-api';

vi.mock('@/api/recipes-api', () => ({
    default: {
        getRecipes: vi.fn(),
        getRecipeById: vi.fn(),
    },
}));

describe('useCommonStore', () => {
    let store;

    beforeEach(() => {
        setActivePinia(createPinia());
        store = useCommonStore();
        vi.useFakeTimers();
        vi.spyOn(console, 'error').mockImplementation(() => {});
    });

    afterEach(() => {
        vi.useRealTimers();
        vi.clearAllMocks();
        vi.restoreAllMocks();
    });

    it('starts idle with no recipes and no load errors', () => {
        expect(store.$state).toEqual({
            status: 'idle',
            recipes: [],
            selectedRecipe: null,
            selectedRecipeError: null,
            selectedRecipeScale: 1,
            selectedRecipeScaleError: null,
            scalingStatus: 'idle',
            recipesLoadError: null,
        });
    });

    describe('loadRecipes', () => {
        it('is loading while the request is in flight', () => {
            recipesApi.getRecipes.mockReturnValue(new Promise(() => {}));

            store.loadRecipes();

            expect(store.status).toBe('loading');
        });

        it('stores the recipes and returns to idle', async () => {
            const recipes = [{ recipeId: '1', recipeName: 'Soup' }];
            recipesApi.getRecipes.mockResolvedValue(recipes);

            await store.loadRecipes();

            expect(store.recipes).toEqual(recipes);
            expect(store.status).toBe('idle');
        });

        it('records a load error, logs it and sets error status on failure', async () => {
            const err = new Error('boom');
            recipesApi.getRecipes.mockRejectedValue(err);

            await store.loadRecipes();

            expect(store.status).toBe('error');
            expect(store.recipes).toEqual([]);
            expect(store.recipesLoadError).toBe('Unable to load recipes');
            expect(console.error).toHaveBeenCalledWith(err);
        });

        it('keeps the load error until a later load succeeds', async () => {
            recipesApi.getRecipes.mockRejectedValue(new Error('boom'));
            await store.loadRecipes();
            vi.advanceTimersByTime(10_000);
            expect(store.recipesLoadError).toBe('Unable to load recipes');

            recipesApi.getRecipes.mockResolvedValue([]);
            await store.loadRecipes();

            expect(store.recipesLoadError).toBeNull();
        });
    });

    describe('loadSelectedRecipe', () => {
        it('fetches the recipe by id, stores it and returns to idle', async () => {
            const recipe = { recipeId: '42', recipeName: 'Stew' };
            recipesApi.getRecipeById.mockResolvedValue(recipe);

            await store.loadSelectedRecipe('42');

            expect(recipesApi.getRecipeById).toHaveBeenCalledWith('42');
            expect(store.selectedRecipe).toEqual(recipe);
            expect(store.status).toBe('idle');
        });

        it('forgets the previous recipe while the next one loads', () => {
            store.selectedRecipe = { recipeId: '7', recipeName: 'Soup' };
            store.selectedRecipeError = 'failed';
            recipesApi.getRecipeById.mockReturnValue(new Promise(() => {}));

            store.loadSelectedRecipe('42');

            expect(store.selectedRecipe).toBeNull();
            expect(store.selectedRecipeError).toBeNull();
            expect(store.status).toBe('loading');
        });

        it('records a recipe the service does not have as not found', async () => {
            recipesApi.getRecipeById.mockRejectedValue(Object.assign(new Error('Not Found'), { status: 404 }));

            await store.loadSelectedRecipe('42');

            expect(store.status).toBe('error');
            expect(store.selectedRecipe).toBeNull();
            expect(store.selectedRecipeError).toBe('not-found');
        });

        it('records any other failure as failed, and logs it', async () => {
            const err = new Error('boom');
            recipesApi.getRecipeById.mockRejectedValue(err);

            await store.loadSelectedRecipe('42');

            expect(store.status).toBe('error');
            expect(store.selectedRecipeError).toBe('failed');
            expect(console.error).toHaveBeenCalledWith(err);
        });

        it("leaves the recipe list's load error alone", async () => {
            recipesApi.getRecipeById.mockRejectedValue(new Error('boom'));

            await store.loadSelectedRecipe('42');

            expect(store.recipesLoadError).toBeNull();
        });

        it('opens the recipe at 1x, with no scale error', async () => {
            store.selectedRecipeScale = 3;
            store.selectedRecipeScaleError = 'failed';
            recipesApi.getRecipeById.mockResolvedValue({ recipeId: '42' });

            await store.loadSelectedRecipe('42');

            expect(store.selectedRecipeScale).toBe(1);
            expect(store.selectedRecipeScaleError).toBeNull();
        });
    });

    describe('scaleSelectedRecipe', () => {
        const recipe = { recipeId: '42', recipeName: 'Stew' };

        beforeEach(() => {
            store.selectedRecipe = recipe;
        });

        it('keeps the recipe shown while the scaled one loads', () => {
            recipesApi.getRecipeById.mockReturnValue(new Promise(() => {}));

            store.scaleSelectedRecipe('42', 2);

            expect(store.selectedRecipe).toEqual(recipe);
            expect(store.scalingStatus).toBe('loading');
            expect(store.status).toBe('idle');
        });

        it('shows the scaled recipe, and the scale it is shown at', async () => {
            const scaled = { ...recipe, yield: { value: 12, kind: 'servings' } };
            store.selectedRecipeScaleError = 'failed';
            recipesApi.getRecipeById.mockResolvedValue(scaled);

            await store.scaleSelectedRecipe('42', 2);

            expect(recipesApi.getRecipeById).toHaveBeenCalledWith('42', 2);
            expect(store.selectedRecipe).toEqual(scaled);
            expect(store.selectedRecipeScale).toBe(2);
            expect(store.selectedRecipeScaleError).toBeNull();
            expect(store.scalingStatus).toBe('idle');
        });

        it('keeps the recipe and its scale, and logs, when the load fails', async () => {
            const err = new Error('boom');
            recipesApi.getRecipeById.mockRejectedValue(err);

            await store.scaleSelectedRecipe('42', 2);

            expect(store.selectedRecipe).toEqual(recipe);
            expect(store.selectedRecipeScale).toBe(1);
            expect(store.selectedRecipeScaleError).toBe('failed');
            expect(store.selectedRecipeError).toBeNull();
            expect(store.scalingStatus).toBe('idle');
            expect(console.error).toHaveBeenCalledWith(err);
        });

        it('ignores the answer when another recipe was opened meanwhile', async () => {
            let answer;
            recipesApi.getRecipeById.mockReturnValue(new Promise(resolve => { answer = resolve; }));
            const scaling = store.scaleSelectedRecipe('42', 2);
            store.selectedRecipe = { recipeId: '43', recipeName: 'Soup' };

            answer({ ...recipe, recipeName: 'Scaled Stew' });
            await scaling;

            expect(store.selectedRecipe.recipeId).toBe('43');
            expect(store.selectedRecipeScale).toBe(1);
        });

        it('shows the last scale asked for, though an earlier answer comes after it', async () => {
            const answers = {};
            recipesApi.getRecipeById.mockImplementation((id, scale) => new Promise((resolve) => { answers[scale] = resolve; }));
            const first = store.scaleSelectedRecipe('42', 2);
            const second = store.scaleSelectedRecipe('42', 3);

            answers[3]({ ...recipe, recipeName: 'Stew at 3' });
            await second;
            answers[2]({ ...recipe, recipeName: 'Stew at 2' });
            await first;

            expect(store.selectedRecipe.recipeName).toBe('Stew at 3');
            expect(store.selectedRecipeScale).toBe(3);
        });

        it('is still loading when only an earlier scale has answered', async () => {
            const answers = {};
            recipesApi.getRecipeById.mockImplementation((id, scale) => new Promise((resolve) => { answers[scale] = resolve; }));
            const first = store.scaleSelectedRecipe('42', 2);
            store.scaleSelectedRecipe('42', 3);

            answers[2]({ ...recipe, recipeName: 'Stew at 2' });
            await first;

            expect(store.selectedRecipe).toEqual(recipe);
            expect(store.scalingStatus).toBe('loading');
        });

        it('ignores the answer when the same recipe was opened again meanwhile', async () => {
            let answer;
            recipesApi.getRecipeById.mockReturnValueOnce(new Promise((resolve) => { answer = resolve; }));
            const scaling = store.scaleSelectedRecipe('42', 2);
            recipesApi.getRecipeById.mockResolvedValueOnce(recipe);
            await store.loadSelectedRecipe('42');
            expect(store.scalingStatus).toBe('idle');

            answer({ ...recipe, recipeName: 'Scaled Stew' });
            await scaling;

            expect(store.selectedRecipe).toEqual(recipe);
            expect(store.selectedRecipeScale).toBe(1);
        });

        it('ignores a failure when another recipe was opened meanwhile', async () => {
            let fail;
            recipesApi.getRecipeById.mockReturnValue(new Promise((resolve, reject) => { fail = reject; }));
            const scaling = store.scaleSelectedRecipe('42', 2);
            store.selectedRecipe = { recipeId: '43', recipeName: 'Soup' };

            fail(new Error('boom'));
            await scaling;

            expect(store.selectedRecipeScaleError).toBeNull();
        });
    });
});
