import { flushPromises } from '@vue/test-utils';
import { createTestingPinia } from '@pinia/testing';

import { mountWithPlugins } from '../../../helpers/mount';
import DashboardPage from '@/components/views/DashboardPage.vue';
import { useCommonStore } from '@/store';

const soup = { recipeId: 'soup-id', recipeName: 'Soup' };

function mountPage(state = {}) {
    const router = { push: vi.fn() };
    const wrapper = mountWithPlugins(DashboardPage, {
        global: {
            plugins: [createTestingPinia({ createSpy: vi.fn, initialState: { common: state } })],
            mocks: { $router: router },
        },
    });
    const button = name => wrapper.findAll('button').find(found => found.text() === name);

    return { wrapper, router, store: useCommonStore(), button };
}

describe('DashboardPage', () => {
    beforeEach(() => localStorage.clear());

    it('shows the logo from the asset path', () => {
        const { wrapper } = mountPage();

        expect(wrapper.find('h1').text()).toBe('Voracious Appetite');
        expect(wrapper.vm.getAssetPath('ai-cardinal.jpg')).toBe('/assets-test/ai-cardinal.jpg');
    });

    it('navigates to the recipes list', async () => {
        const { router, button } = mountPage();

        await button('Recipes').trigger('click');

        expect(router.push).toHaveBeenCalledWith('/recipes');
    });

    describe('Surprise me', () => {
        it('opens a recipe, without loading the recipes again', async () => {
            const { router, store, button } = mountPage({ recipes: [soup] });

            await button('Surprise me').trigger('click');
            await flushPromises();

            expect(router.push).toHaveBeenCalledWith('/recipes/soup-id');
            expect(store.loadRecipes).not.toHaveBeenCalled();
        });

        it('loads the recipes first when there are none', async () => {
            const { router, store, button } = mountPage();
            store.loadRecipes.mockImplementation(async () => {
                store.recipes = [soup];
            });

            await button('Surprise me').trigger('click');
            await flushPromises();

            expect(router.push).toHaveBeenCalledWith('/recipes/soup-id');
        });

        it('says so when the recipes cannot be loaded, until a try succeeds', async () => {
            const { wrapper, router, store, button } = mountPage();
            store.loadRecipes.mockImplementation(async () => {
                store.recipesLoadError = 'Unable to load recipes';
            });

            await button('Surprise me').trigger('click');
            await flushPromises();

            expect(wrapper.find('[role="alert"]').text()).toBe('Unable to load recipes');
            expect(router.push).not.toHaveBeenCalled();

            store.recipes = [soup];
            await button('Surprise me').trigger('click');
            await flushPromises();

            expect(wrapper.find('[role="alert"]').exists()).toBe(false);
            expect(router.push).toHaveBeenCalledWith('/recipes/soup-id');
        });

        it('opens nothing once the dashboard has been left', async () => {
            const { wrapper, router, store, button } = mountPage();
            let finishLoading;
            store.loadRecipes.mockImplementation(() => new Promise((resolve) => {
                finishLoading = resolve;
            }));

            await button('Surprise me').trigger('click');
            wrapper.unmount();
            store.recipes = [soup];
            finishLoading();
            await flushPromises();

            expect(router.push).not.toHaveBeenCalled();
        });
    });
});
