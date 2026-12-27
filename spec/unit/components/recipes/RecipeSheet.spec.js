import { mountWithPlugins } from '../../../helpers/mount';
import RecipeSheet from '@/components/recipes/RecipeSheet.vue';

const recipe = {
    recipeName: 'Beef Stew',
    keywords: ['winter'],
    prep: { value: 20, kind: 'minutes' },
    cook: { value: 2, kind: 'hours' },
    yield: { value: 6, kind: 'servings' },
    nutrition: { calories: 450 },
    ingredients: [
        { name: 'Beef', quantity: { value: 2, kind: 'pounds' }, notes: 'diced' },
        { name: 'Onions', quantity: { value: 3, kind: '' }, notes: '' },
    ],
    steps: [{ text: 'Brown the beef.' }, { text: 'Simmer.' }],
};

describe('RecipeSheet', () => {
    let wrapper;

    // The sheet is on <body>, outside the wrapper
    const mountSheet = (props) => {
        wrapper = mountWithPlugins(RecipeSheet, { props: { recipe, ...props } });
        return document.querySelector('body > .recipe-sheet');
    };
    const textsOf = (sheet, selector) => [...sheet.querySelectorAll(selector)]
        .map(element => element.textContent.replace(/\s+/g, ' ').trim());

    afterEach(() => wrapper.unmount());

    it('holds the name, times, yield, ingredients and steps', () => {
        const sheet = mountSheet();

        expect(textsOf(sheet, 'h1')).toEqual(['Beef Stew']);
        expect(textsOf(sheet, '.recipe-sheet__facts > span')).toEqual(['Prep: 20 minutes', 'Cook: 2 hours', 'Yield: 6 servings']);
        expect(textsOf(sheet, 'ul li')).toEqual(['2 lb Beef, diced', '3 Onions']);
        expect(textsOf(sheet, 'ol li')).toEqual(['Brown the beef.', 'Simmer.']);
    });

    it('shows no 0 where no amount is set', () => {
        const ingredients = [
            { name: 'Salt', quantity: { value: 0, kind: '' }, notes: 'to taste' },
            { name: 'Fresh Herbs', quantity: { value: 0, kind: 'garnish' }, notes: '' },
        ];

        expect(textsOf(mountSheet({ recipe: { ...recipe, ingredients } }), 'ul li')).toEqual(['Salt, to taste', 'garnish Fresh Herbs']);
    });

    it('leaves out the keywords, and the nutrition unless asked for it', () => {
        const sheet = mountSheet();

        expect(sheet.textContent).not.toContain('winter');
        expect(sheet.textContent).not.toContain('450');
    });

    it('has the nutrition when asked for it', () => {
        const sheet = mountSheet({ withNutrition: true });

        expect(textsOf(sheet, '.recipe-sheet__nutrition')).toEqual(['Nutrition per serving: 450 calories']);
    });

    it('has no nutrition line for a recipe that gives none', () => {
        const sheet = mountSheet({ recipe: { ...recipe, nutrition: {} }, withNutrition: true });

        expect(sheet.querySelector('.recipe-sheet__nutrition')).toBeNull();
    });

    it('names the scale when it is not 1', () => {
        const sheet = mountSheet({ scale: 2 });

        expect(textsOf(sheet, '.recipe-sheet__facts > span')).toContain('Scale: 2×');
    });

    it.each([
        [{ name: 'Grandma' }, 'Source: Grandma'],
        [{ name: 'Good Eats', url: 'https://example.com/stew' }, 'Source: Good Eats, https://example.com/stew'],
    ])('ends with the source %j', (source, text) => {
        const sheet = mountSheet({ recipe: { ...recipe, source } });

        expect(textsOf(sheet, '.recipe-sheet__source')).toEqual([text]);
    });

    it('names no source when the recipe has none', () => {
        const sheet = mountSheet();

        expect(sheet.textContent).not.toContain('Source');
    });

    it('leaves out a time the recipe does not give', () => {
        const sheet = mountSheet({ recipe: { ...recipe, prep: undefined } });

        expect(textsOf(sheet, '.recipe-sheet__facts > span')).toEqual(['Cook: 2 hours', 'Yield: 6 servings']);
    });

    it('goes when its page does, so that other pages print as usual', () => {
        mountSheet();

        wrapper.unmount();

        expect(document.querySelector('.recipe-sheet')).toBeNull();
    });
});
