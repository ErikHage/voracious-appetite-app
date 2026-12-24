import { mountWithPlugins } from '../../../helpers/mount';
import RecipeSource from '@/components/recipes/RecipeSource.vue';

describe('RecipeSource', () => {
    const mountSource = source => mountWithPlugins(RecipeSource, { props: { source } });

    it('links to the source, in a new tab', () => {
        const link = mountSource({ name: 'Good Eats', url: 'https://example.com/fries' }).find('a');

        expect(link.text()).toBe('Good Eats');
        expect(link.attributes()).toMatchObject({
            href: 'https://example.com/fries', target: '_blank', rel: 'noopener noreferrer',
        });
    });

    it.each([undefined, '', 'example.com', 'javascript:alert(1)'])('only names it when its url is %s', (url) => {
        const wrapper = mountSource({ name: 'Grandma', url });

        expect(wrapper.text()).toBe('Source: Grandma');
        expect(wrapper.find('a').exists()).toBe(false);
    });
});
