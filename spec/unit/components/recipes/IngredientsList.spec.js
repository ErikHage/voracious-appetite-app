import { mountWithPlugins } from '../../../helpers/mount';
import IngredientsList from '@/components/recipes/IngredientsList.vue';

describe('IngredientsList', () => {
    it('shows each ingredient with its quantity, display unit and notes', () => {
        const wrapper = mountWithPlugins(IngredientsList, {
            props: {
                ingredients: [
                    { name: 'flour', quantity: { value: 2, kind: 'cup' } },
                    { name: 'salt', quantity: { value: 1, kind: 'TEASPOON' }, notes: 'kosher' },
                    { name: 'eggs', quantity: { value: 3, kind: null } },
                ],
            },
        });

        const rows = wrapper.findAll('tbody tr');
        expect(rows).toHaveLength(3);

        expect(rows[0].find('.quantity-col').text()).toBe('2 cups');
        expect(rows[0].find('.name-col').text()).toBe('flour');
        expect(rows[0].find('.ingredient-notes').exists()).toBe(false);

        expect(rows[1].find('.quantity-col').text()).toBe('1 tsp');
        expect(rows[1].find('.ingredient-notes').text()).toBe('kosher');

        expect(rows[2].find('.quantity-col').text()).toBe('3');
    });

    it('shows no 0 where no amount is set, but keeps the unit', () => {
        const wrapper = mountWithPlugins(IngredientsList, {
            props: {
                ingredients: [
                    { name: 'salt', quantity: { value: 0, kind: '' }, notes: 'to taste' },
                    { name: 'herbs', quantity: { value: 0, kind: 'garnish' } },
                ],
            },
        });

        expect(wrapper.findAll('.quantity-col').map(cell => cell.text())).toEqual(['', 'garnish']);
    });

    it('says there are no ingredients by default', () => {
        const wrapper = mountWithPlugins(IngredientsList);

        expect(wrapper.findAll('tbody tr').map(row => row.text())).toEqual(['No ingredients']);
    });

    it('reports what is ticked, and marks it', async () => {
        const wrapper = mountWithPlugins(IngredientsList, {
            props: {
                ingredients: [
                    { name: 'flour', quantity: { value: 2, kind: 'cup' } },
                    { name: 'eggs', quantity: { value: 3, kind: '' } },
                ],
                ticked: [1],
            },
        });

        const boxes = wrapper.findAll('input[type="checkbox"]');
        expect(boxes.map(box => box.element.checked)).toEqual([false, true]);
        expect(wrapper.findAll('.name-col label').map(label => label.classes('text-decoration-line-through'))).toEqual([false, true]);
        // The text is the box's label, so a tap on it ticks the box
        expect(wrapper.findAll('.name-col label').map(label => label.attributes('for'))).toEqual(boxes.map(box => box.attributes('id')));

        await boxes[0].setValue(true);

        expect(wrapper.emitted('update:ticked')).toEqual([[[1, 0]]]);
    });
});
