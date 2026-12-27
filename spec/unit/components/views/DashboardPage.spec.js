import { flushPromises } from '@vue/test-utils';
import { createTestingPinia } from '@pinia/testing';

import { mountWithPlugins } from '../../../helpers/mount';
import DashboardPage from '@/components/views/DashboardPage.vue';
import { useCommonStore } from '@/store';

const soup = { recipeId: 'soup-id', recipeName: 'Soup' };

function mountPage(state = {}, savedRecipes = {}) {
    const router = { push: vi.fn() };
    const wrapper = mountWithPlugins(DashboardPage, {
        global: {
            plugins: [createTestingPinia({ createSpy: vi.fn, initialState: { common: state, savedRecipes } })],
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

    it('navigates to What can I make?', async () => {
        const { router, button } = mountPage();

        await button('What can I make?').trigger('click');

        expect(router.push).toHaveBeenCalledWith('/what-can-i-make');
    });

    describe('favourites and recently viewed', () => {
        const pie = { recipeId: 'pie-id', recipeName: 'Apple Pie' };
        const stew = { recipeId: 'stew-id', recipeName: 'Beef Stew' };
        const recipes = [soup, stew, pie];
        const lists = wrapper => Object.fromEntries(wrapper.findAllComponents({ name: 'RecipeLinks' }).map(list => [
            list.props('title'),
            list.findAllComponents({ name: 'FrListItem' }).map(item => [item.props('title'), item.props('to')]),
        ]));

        it('lists favourites by name and recently viewed as they came, without any that no longer exist', () => {
            const { wrapper, store } = mountPage({ recipes },
                { favourites: ['soup-id', 'gone', 'pie-id'], recentlyViewed: ['stew-id', 'gone', 'pie-id'] });

            expect(lists(wrapper)).toEqual({
                Favourites: [['Apple Pie', '/recipes/pie-id'], ['Soup', '/recipes/soup-id']],
                'Recently viewed': [['Beef Stew', '/recipes/stew-id'], ['Apple Pie', '/recipes/pie-id']],
            });
            expect(store.loadRecipes).not.toHaveBeenCalled();
        });

        it('shows neither, and loads nothing, when nothing is saved', () => {
            const { wrapper, store } = mountPage();

            expect(lists(wrapper)).toEqual({});
            expect(store.loadRecipes).not.toHaveBeenCalled();
        });

        it('leaves out a list with nothing left in it', () => {
            const { wrapper } = mountPage({ recipes }, { favourites: ['gone'], recentlyViewed: ['pie-id'] });

            expect(Object.keys(lists(wrapper))).toEqual(['Recently viewed']);
        });

        it('loads the recipes for their names', async () => {
            const { wrapper, store } = mountPage({}, { recentlyViewed: ['pie-id'] });
            expect(store.loadRecipes).toHaveBeenCalledOnce();

            store.recipes = recipes;
            await flushPromises();

            expect(lists(wrapper)).toEqual({ 'Recently viewed': [['Apple Pie', '/recipes/pie-id']] });
        });

        it('says so when they cannot be loaded', async () => {
            const { wrapper } = mountPage({ recipesLoadError: 'Unable to load recipes' }, { favourites: ['pie-id'] });
            await flushPromises();

            expect(wrapper.find('[role="alert"]').text()).toBe('Unable to load recipes');
        });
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
