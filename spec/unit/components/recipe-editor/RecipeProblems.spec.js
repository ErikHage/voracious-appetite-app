import { mountWithPlugins } from '../../../helpers/mount';
import RecipeProblems from '@/components/recipe-editor/RecipeProblems.vue';

const anError = { path: 'ingredients[0].quantity.value', rule: 'ingredients.quantity.value', message: 'Use a number.', severity: 'error' };
const aWarning = { path: 'keywords', rule: 'keywords', message: 'Use 2 to 5 keywords.', severity: 'warning' };
const aWholeRecipeError = { path: '', rule: 'top-level-keys', message: 'Put the keys in order.', severity: 'error' };

function mountProblems(problems) {
    return mountWithPlugins(RecipeProblems, { props: { result: { valid: false, problems } } });
}

const items = wrapper => wrapper.findAll('.recipe-problems__item');

describe('RecipeProblems', () => {
    it('says the recipe meets the standards when there are no problems', () => {
        const wrapper = mountProblems([]);

        expect(wrapper.find('#recipe-problems').text()).toContain('No problems found. The recipe meets the standards.');
        expect(wrapper.find('.v-alert').classes().join(' ')).toContain('success');
    });

    it.each([
        [[anError, aWarning, aWarning], '1 error and 2 warnings'],
        [[anError, anError], '2 errors'],
        [[aWarning], '1 warning'],
    ])('sums up the problems', (problems, summary) => {
        expect(mountProblems(problems).text()).toContain(summary);
    });

    it('shows a danger alert when there is an error, and a warning alert for warnings alone', () => {
        expect(mountProblems([anError]).find('.v-alert').classes().join(' ')).toContain('error');
        expect(mountProblems([aWarning]).find('.v-alert').classes().join(' ')).toContain('warning');
    });

    it('lists each problem with its severity, path and message', () => {
        const wrapper = mountProblems([anError, aWarning]);

        expect(items(wrapper).map(item => item.element.textContent)).toEqual([
            'Error: ingredients[0].quantity.value Use a number.',
            'Warning: keywords Use 2 to 5 keywords.',
        ]);
    });

    it('emits the field id when a problem with a field is clicked', async () => {
        const wrapper = mountProblems([anError]);

        await wrapper.find('.recipe-problems__link').trigger('click');

        expect(wrapper.emitted('select')).toEqual([['ingredient-0-value']]);
    });

    it('gives a problem about the whole recipe no link', () => {
        const wrapper = mountProblems([aWholeRecipeError]);

        expect(wrapper.find('.recipe-problems__link').exists()).toBe(false);
        expect(items(wrapper)[0].text()).toContain('Put the keys in order.');
    });
});
