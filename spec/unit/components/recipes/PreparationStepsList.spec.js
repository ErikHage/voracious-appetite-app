import { mountWithPlugins } from '../../../helpers/mount';
import PreparationStepsList from '@/components/recipes/PreparationStepsList.vue';

describe('PreparationStepsList', () => {
    it('shows the steps in order', () => {
        const wrapper = mountWithPlugins(PreparationStepsList, {
            props: { steps: [{ text: 'Chop.' }, { text: 'Simmer.' }] },
        });

        expect(wrapper.findAll('ol li').map(li => li.text())).toEqual(['Chop.', 'Simmer.']);
    });

    it('renders no steps by default', () => {
        const wrapper = mountWithPlugins(PreparationStepsList);

        expect(wrapper.findAll('ol li')).toHaveLength(0);
    });

    it('reports what is ticked, and marks it', async () => {
        const wrapper = mountWithPlugins(PreparationStepsList, {
            props: { steps: [{ text: 'Chop.' }, { text: 'Simmer.' }], ticked: [1] },
        });

        const boxes = wrapper.findAll('input[type="checkbox"]');
        expect(boxes.map(box => box.element.checked)).toEqual([false, true]);
        expect(wrapper.findAll('li label').map(label => label.classes('text-decoration-line-through'))).toEqual([false, true]);
        // The text is the box's label, so a tap on it ticks the box
        expect(wrapper.findAll('li label').map(label => label.attributes('for'))).toEqual(boxes.map(box => box.attributes('id')));

        await boxes[0].setValue(true);

        expect(wrapper.emitted('update:ticked')).toEqual([[[1, 0]]]);
    });
});
