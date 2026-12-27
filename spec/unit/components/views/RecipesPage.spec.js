import { createTestingPinia } from '@pinia/testing';
import { mountWithPlugins } from '../../../helpers/mount';
import RecipesPage from '@/components/views/RecipesPage.vue';
import { useCommonStore } from '@/store';
import { keywordFilterStorageKey, recipeFilterStorageKey } from '@/utils/constants';

// filterMatchString as recipes-service builds it: the name's words, then the
// keywords, joined with '.' and lowercased
const recipes = [
    { recipeId: '2', recipeName: 'Lentil Soup', filterMatchString: 'lentil.soup.vegan', keywords: ['vegan'] },
    { recipeId: '1', recipeName: 'Beef Stew', filterMatchString: 'beef.stew.comfort', keywords: ['comfort'] },
    { recipeId: '3', recipeName: 'Apple Pie', filterMatchString: 'apple.pie.dessert.vegan', keywords: ['dessert', 'vegan'] },
];

function mountPage(state = {}, favourites = []) {
    const router = { push: vi.fn() };
    const pinia = createTestingPinia({ initialState: { common: { recipes, ...state }, savedRecipes: { favourites } } });
    const wrapper = mountWithPlugins(RecipesPage, {
        global: {
            plugins: [pinia],
            mocks: { $router: router },
        },
    });
    return { wrapper, router, store: useCommonStore(pinia) };
}

// The rows that are recipes: not the one that says there are none
function recipeNames(wrapper) {
    return wrapper.findAll('tbody tr:not(.fr-table__empty)').map(row => row.text());
}

describe('RecipesPage', () => {
    beforeEach(() => {
        sessionStorage.clear();
    });

    it('loads recipes on mount', () => {
        const { store } = mountPage();

        expect(store.loadRecipes).toHaveBeenCalledTimes(1);
    });

    it('lists all recipes sorted by name when there is no filter', () => {
        const { wrapper } = mountPage();

        expect(recipeNames(wrapper)).toEqual(['Apple Pie', 'Beef Stew', 'Lentil Soup']);
        expect(wrapper.text()).toContain('Showing 3 of 3 recipes');
    });

    it('filters on filterMatchString, ignoring case', async () => {
        const { wrapper } = mountPage();

        await wrapper.find('#filter-recipes').setValue('sOUP');

        expect(recipeNames(wrapper)).toEqual(['Lentil Soup']);
        expect(wrapper.text()).toContain('Showing 1 of 3 recipes');
    });

    it('matches on words beyond the recipe name', async () => {
        const { wrapper } = mountPage();

        await wrapper.find('#filter-recipes').setValue('vegan');

        expect(recipeNames(wrapper)).toEqual(expect.arrayContaining(['Lentil Soup', 'Apple Pie']));
        expect(wrapper.text()).toContain('Showing 2 of 3 recipes');
    });

    it('finds a recipe by its full name', async () => {
        const { wrapper } = mountPage();

        await wrapper.find('#filter-recipes').setValue('Lentil Soup');

        expect(recipeNames(wrapper)).toEqual(['Lentil Soup']);
    });

    it('matches the words in any order', async () => {
        const { wrapper } = mountPage();

        await wrapper.find('#filter-recipes').setValue('soup lentil');

        expect(recipeNames(wrapper)).toEqual(['Lentil Soup']);
    });

    it('matches a word of the name together with a keyword', async () => {
        const { wrapper } = mountPage();

        await wrapper.find('#filter-recipes').setValue('soup vegan');

        expect(recipeNames(wrapper)).toEqual(['Lentil Soup']);
    });

    it('needs every word to match', async () => {
        const { wrapper } = mountPage();

        await wrapper.find('#filter-recipes').setValue('soup dessert');

        expect(recipeNames(wrapper)).toEqual([]);
        expect(wrapper.text()).toContain('Showing 0 of 3 recipes');
    });

    it('lists every recipe for a search of only spaces', async () => {
        const { wrapper } = mountPage();

        await wrapper.find('#filter-recipes').setValue('   ');

        expect(wrapper.text()).toContain('Showing 3 of 3 recipes');
    });

    it('keeps the store order when a filter is active', async () => {
        // current behavior: the filtered branch returns early and skips the name sort
        const { wrapper } = mountPage();

        await wrapper.find('#filter-recipes').setValue('e');

        expect(recipeNames(wrapper)).toEqual(['Lentil Soup', 'Beef Stew', 'Apple Pie']);
    });

    it('says so when no recipe matches', async () => {
        const { wrapper } = mountPage();

        await wrapper.find('#filter-recipes').setValue('pizza');

        expect(recipeNames(wrapper)).toEqual([]);
        expect(wrapper.find('.fr-table__empty').text()).toBe('No recipe matches the search');
        expect(wrapper.text()).toContain('Showing 0 of 3 recipes');
    });

    it('navigates to the recipe details when a recipe is clicked', async () => {
        const { wrapper, router } = mountPage();

        await wrapper.findAll('tbody tr:not(.fr-table__empty)')[1].trigger('click');

        expect(router.push).toHaveBeenCalledWith('/recipes/1');
    });

    describe('Favourites only', () => {
        const turnOn = wrapper => wrapper.findComponent({ name: 'FrToggleSwitch' }).find('input').setValue(true);
        const emptyText = wrapper => wrapper.find('.fr-table__empty').text();

        it('lists the favourites by name, leaving out one that no longer exists', async () => {
            const { wrapper } = mountPage({}, ['2', 'gone', '3']);
            expect(recipeNames(wrapper)).toHaveLength(3);

            await turnOn(wrapper);

            expect(recipeNames(wrapper)).toEqual(['Apple Pie', 'Lentil Soup']);
            expect(wrapper.text()).toContain('Showing 2 of 3 recipes');
        });

        it('narrows a search', async () => {
            const { wrapper } = mountPage({}, ['2', '1']);
            await turnOn(wrapper);

            await wrapper.find('#filter-recipes').setValue('vegan');
            expect(recipeNames(wrapper)).toEqual(['Lentil Soup']);

            await wrapper.find('#filter-recipes').setValue('pie');
            expect(emptyText(wrapper)).toBe('No favourite matches the search');
        });

        it('says how to add one when there are none', async () => {
            const { wrapper } = mountPage();

            await turnOn(wrapper);

            expect(emptyText(wrapper)).toBe("No favourites yet. Add one with the heart on a recipe's page");
        });

        it('lasts for the visit, until turned off', async () => {
            const { wrapper } = mountPage({}, ['2']);
            await turnOn(wrapper);

            const { wrapper: reopened } = mountPage({}, ['2']);
            expect(recipeNames(reopened)).toEqual(['Lentil Soup']);
            await reopened.findComponent({ name: 'FrToggleSwitch' }).find('input').setValue(false);

            expect(recipeNames(mountPage({}, ['2']).wrapper)).toHaveLength(3);
        });
    });

    describe('keyword filter', () => {
        const picker = wrapper => wrapper.findComponent({ name: 'FrAutocomplete' });
        const choose = (wrapper, ...keywords) => picker(wrapper).vm.$emit('update:modelValue', keywords);
        const emptyText = wrapper => wrapper.find('.fr-table__empty').text();

        it('offers the keywords of every recipe, whatever the list is narrowed to', async () => {
            const { wrapper } = mountPage();
            await choose(wrapper, 'comfort');

            expect(picker(wrapper).props('options')).toEqual([
                { keyword: 'vegan', count: 2 },
                { keyword: 'comfort', count: 1 },
                { keyword: 'dessert', count: 1 },
            ]);
        });

        it('finds a keyword by part of it, ignoring case and spaces around it, but not by its count', () => {
            const matches = picker(mountPage().wrapper).props('filter');

            expect(matches(' DESS ', { keyword: 'dessert', count: 1 })).toBe(true);
            expect(matches('1', { keyword: 'dessert', count: 1 })).toBe(false);
        });

        it('lists the recipes that have every keyword, sorted by name', async () => {
            const { wrapper } = mountPage();

            await choose(wrapper, 'vegan');
            expect(recipeNames(wrapper)).toEqual(['Apple Pie', 'Lentil Soup']);

            await choose(wrapper, 'vegan', 'dessert');
            expect(recipeNames(wrapper)).toEqual(['Apple Pie']);
            expect(wrapper.text()).toContain('Showing 1 of 3 recipes');
        });

        it('narrows the search and the favourites', async () => {
            const { wrapper } = mountPage({}, ['1', '2']);
            await choose(wrapper, 'vegan');

            await wrapper.find('#filter-recipes').setValue('pie');
            expect(recipeNames(wrapper)).toEqual(['Apple Pie']);

            await wrapper.find('#filter-recipes').setValue('');
            await wrapper.findComponent({ name: 'FrToggleSwitch' }).find('input').setValue(true);
            expect(recipeNames(wrapper)).toEqual(['Lentil Soup']);
        });

        it('says what left the list empty', async () => {
            const { wrapper } = mountPage();
            await choose(wrapper, 'dessert', 'comfort');
            expect(emptyText(wrapper)).toBe('No recipe has every keyword');

            await wrapper.find('#filter-recipes').setValue('pie');
            expect(emptyText(wrapper)).toBe('No recipe matches the search and has every keyword');

            await wrapper.find('#filter-recipes').setValue('');
            await wrapper.findComponent({ name: 'FrToggleSwitch' }).find('input').setValue(true);
            expect(emptyText(wrapper)).toBe('No favourite has every keyword');
        });

        it('lasts for the visit, until the keywords are removed', async () => {
            await choose(mountPage().wrapper, 'dessert');

            const { wrapper } = mountPage();
            expect(picker(wrapper).props('modelValue')).toEqual(['dessert']);
            expect(recipeNames(wrapper)).toEqual(['Apple Pie']);

            await choose(wrapper);
            expect(sessionStorage.getItem(keywordFilterStorageKey)).toBeNull();
            expect(recipeNames(mountPage().wrapper)).toHaveLength(3);
        });

        it.each(['["dessert"', '"dessert"', 'null'])('starts with none when %s is saved', (saved) => {
            sessionStorage.setItem(keywordFilterStorageKey, saved);

            const { wrapper } = mountPage();

            expect(picker(wrapper).props('modelValue')).toEqual([]);
            expect(recipeNames(wrapper)).toHaveLength(3);
        });

        it('still lists the recipes when the service sends no keywords', () => {
            const older = recipes.map(({ keywords, ...recipe }) => recipe);

            expect(recipeNames(mountPage({ recipes: older }).wrapper)).toHaveLength(3);
        });
    });

    describe('saved search', () => {
        it('starts with an empty search when nothing is saved', () => {
            const { wrapper } = mountPage();

            expect(wrapper.find('#filter-recipes').element.value).toBe('');
            expect(wrapper.text()).toContain('Showing 3 of 3 recipes');
        });

        it('restores the search saved earlier in the session', () => {
            sessionStorage.setItem(recipeFilterStorageKey, 'vegan');

            const { wrapper } = mountPage();

            expect(wrapper.find('#filter-recipes').element.value).toBe('vegan');
            expect(wrapper.text()).toContain('Showing 2 of 3 recipes');
        });

        it('saves the search as the user types', async () => {
            const { wrapper } = mountPage();

            await wrapper.find('#filter-recipes').setValue('soup');

            expect(sessionStorage.getItem(recipeFilterStorageKey)).toBe('soup');
        });

        it('forgets the search when the field is emptied', async () => {
            const { wrapper } = mountPage();

            await wrapper.find('#filter-recipes').setValue('soup');
            await wrapper.find('#filter-recipes').setValue('');

            expect(sessionStorage.getItem(recipeFilterStorageKey)).toBeNull();
        });

        it('forgets the search when the field is cleared', async () => {
            sessionStorage.setItem(recipeFilterStorageKey, 'soup');
            const { wrapper } = mountPage();

            await wrapper.find('[aria-label="Clear"]').trigger('click');

            expect(sessionStorage.getItem(recipeFilterStorageKey)).toBeNull();
            expect(wrapper.text()).toContain('Showing 3 of 3 recipes');
        });
    });

    it('shows the load error as an error alert', () => {
        const { wrapper } = mountPage({ recipesLoadError: 'Unable to load recipes' });

        const alert = wrapper.findComponent({ name: 'FrAlert' });
        expect(alert.text()).toContain('Unable to load recipes');
        expect(alert.props('color')).toBe('danger');
    });

    it('shows no alert when the recipes loaded', () => {
        const { wrapper } = mountPage();

        expect(wrapper.find('.fr-alert').exists()).toBe(false);
    });
});
