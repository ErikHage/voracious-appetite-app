import { createTestingPinia } from '@pinia/testing';

import { mountWithPlugins } from '../../../helpers/mount';
import WhatCanIMakePage from '@/components/views/WhatCanIMakePage.vue';
import { useCommonStore } from '@/store';

const recipes = [
    { recipeId: 'cake-id', recipeName: 'Cake', ingredientNames: ['Eggs', 'Sugar', 'Butter', 'Salt'] },
    { recipeId: 'eggs-id', recipeName: 'Boiled Eggs', ingredientNames: ['Eggs', 'Water'] },
    { recipeId: 'toast-id', recipeName: 'Toast', ingredientNames: ['Bread', 'Butter'] },
];

function mountPage(state = {}) {
    const wrapper = mountWithPlugins(WhatCanIMakePage, {
        global: { plugins: [createTestingPinia({ initialState: { common: { recipes, ...state } } })] },
    });
    const picker = wrapper.findComponent({ name: 'CountedPicker' });

    return {
        wrapper,
        picker,
        store: useCommonStore(),
        pick: (...names) => picker.vm.$emit('update:modelValue', names),
        listed: () => wrapper.findAllComponents({ name: 'FrListItem' })
            .map(item => [item.props('title'), item.props('subtitle'), item.props('to')]),
    };
}

describe('WhatCanIMakePage', () => {
    beforeEach(() => sessionStorage.clear());

    it('loads the recipes, and lists none until something is picked', () => {
        const { wrapper, store, listed } = mountPage();

        expect(store.loadRecipes).toHaveBeenCalledOnce();
        expect(listed()).toEqual([]);
        expect(wrapper.text()).not.toContain('No recipe uses');
    });

    it('offers the ingredients with their number of recipes', () => {
        expect(mountPage().picker.props('options')).toEqual([
            { value: 'Butter', count: 2 },
            { value: 'Eggs', count: 2 },
            { value: 'Bread', count: 1 },
            { value: 'Sugar', count: 1 },
        ]);
    });

    it('says what each recipe uses and needs, the best first, each a link to it', async () => {
        const { pick, listed } = mountPage();

        await pick('Eggs', 'Butter');

        expect(listed()).toEqual([
            ['Cake', 'Uses 2 of 2, needs 1 more', '/recipes/cake-id'],
            ['Boiled Eggs', 'Uses 1 of 2, needs nothing else', '/recipes/eggs-id'],
            ['Toast', 'Uses 1 of 2, needs 1 more', '/recipes/toast-id'],
        ]);
    });

    it('keeps the picks for the visit', async () => {
        await mountPage().pick('Bread');

        const { picker, listed } = mountPage();

        expect(picker.props('modelValue')).toEqual(['Bread']);
        expect(listed()).toHaveLength(1);
    });

    it('says so when no recipe uses a pick any more, but not while they load', async () => {
        const { wrapper, pick } = mountPage();
        await pick('Retired Ingredient');
        expect(wrapper.text()).toContain('No recipe uses what you chose');

        expect(mountPage({ recipes: [] }).wrapper.text()).not.toContain('No recipe uses');
    });

    it('shows the load error as an error alert', () => {
        const alert = mountPage({ recipes: [], recipesLoadError: 'Unable to load recipes' })
            .wrapper.findComponent({ name: 'FrAlert' });

        expect(alert.text()).toContain('Unable to load recipes');
        expect(alert.props('color')).toBe('danger');
    });
});
