import { DOMWrapper, flushPromises } from '@vue/test-utils';
import { mountWithPlugins } from '../../../helpers/mount';
import RecipeEditorPage from '@/components/views/RecipeEditorPage.vue';
import recipesApi from '@/api/recipes-api';
import { ApiError } from '@/api/error-handler';
import { recipeDraftStorageKey } from '@/utils/constants';
import { draftFromRecipe } from '@/utils/recipe-draft';

const toast = { success: vi.fn(), danger: vi.fn() };
vi.mock('@feral-auth/vue-components', async importOriginal => ({ ...await importOriginal(), useToast: () => toast }));

vi.mock('@/api/recipes-api', () => ({
    default: { validateRecipe: vi.fn() },
}));

const oldRecipe = {
    recipeId: 'd5baa7af-08da-46e2-9099-2e8a4f91c001',
    recipeName: 'Alfredo Sauce',
    prep: { kind: 'minutes', value: 5 },
    cook: { kind: 'minutes', value: 10 },
    yield: { kind: 'servings', value: '6' },
    ingredients: [{ name: 'Butter', quantity: { kind: 'cups', value: '0.25' }, notes: '' }],
    steps: [{ id: 0, text: 'Melt the butter.' }],
    keywords: ['pasta', 'sauce'],
    nutrition: {
        servingSize: { type: 'cup', value: 0.5 },
        calories: 300, fats: 30, carbohydrates: 2, sugars: 1, protein: 5,
    },
};

const valid = { valid: true, problems: [] };

function mountPage() {
    return mountWithPlugins(RecipeEditorPage, { attachTo: document.body });
}

const inputValue = (wrapper, id) => wrapper.find(`#${id}`).element.value;

// The Load dialog is teleported to <body>, outside the wrapper
const inDialog = selector => new DOMWrapper(document.querySelector(`#load-dialog ${selector}`));
const dialogIsOpen = () => document.querySelector('.fr-dialog--open') !== null;

async function openLoad(wrapper) {
    await wrapper.find('#load-recipe').trigger('click');
    await flushPromises();
}

async function pasteAndLoad(wrapper, text) {
    await openLoad(wrapper);
    await inDialog('#paste-json').setValue(text);
    await inDialog('#load-pasted').trigger('click');
    await flushPromises();
}

const loadPasted = (wrapper, recipe) => pasteAndLoad(wrapper, JSON.stringify(recipe));

async function convert(wrapper) {
    await wrapper.find('#convert-to-json').trigger('click');
    await flushPromises();
}

const shownJson = wrapper => JSON.parse(wrapper.find('#recipe-json').text());

describe('RecipeEditorPage', () => {
    let wrapper;

    beforeEach(() => {
        localStorage.clear();
        recipesApi.validateRecipe.mockReset();
        recipesApi.validateRecipe.mockResolvedValue(valid);
        vi.spyOn(console, 'log').mockImplementation(() => {});
    });

    afterEach(() => {
        wrapper?.unmount();
        vi.restoreAllMocks();
    });

    it('starts a new recipe with a new id that cannot be edited', () => {
        wrapper = mountPage();
        const id = wrapper.find('#recipe-id');

        expect(id.element.value).toMatch(/^[0-9a-f-]{36}$/);
        expect(id.attributes('readonly')).toBeDefined();
    });

    it('keeps the draft in localStorage, and brings it back on the next visit', async () => {
        wrapper = mountPage();
        await wrapper.find('#recipe-name').setValue('Crispy Oven Fries');
        wrapper.unmount();

        expect(JSON.parse(localStorage.getItem(recipeDraftStorageKey)).recipeName).toBe('Crispy Oven Fries');

        wrapper = mountPage();
        expect(inputValue(wrapper, 'recipe-name')).toBe('Crispy Oven Fries');
    });

    it('brings back a draft kept from before recipes had a source', async () => {
        const { source: _, ...old } = { ...draftFromRecipe(oldRecipe), fileName: '' };
        localStorage.setItem(recipeDraftStorageKey, JSON.stringify(old));

        wrapper = mountPage();

        expect(inputValue(wrapper, 'recipe-name')).toBe('Alfredo Sauce');
        await wrapper.find('#source-name').setValue('Grandma');
        await convert(wrapper);
        expect(shownJson(wrapper).source).toEqual({ name: 'Grandma' });
    });

    it('starts a new recipe when the kept draft cannot be read', () => {
        localStorage.setItem(recipeDraftStorageKey, '{ broken');

        wrapper = mountPage();

        expect(inputValue(wrapper, 'recipe-name')).toBe('');
    });

    it('loads a recipe from a dialog, opened between Clear and Check', async () => {
        wrapper = mountPage();
        const actions = wrapper.findAll('.fr-page__actions .fr-btn, #clear-draft, #load-recipe, #check-recipe')
            .map(button => button.attributes('id'))
            .filter(id => ['clear-draft', 'load-recipe', 'check-recipe'].includes(id));
        expect([...new Set(actions)]).toEqual(['clear-draft', 'load-recipe', 'check-recipe']);
        expect(wrapper.find('#paste-json').exists()).toBe(false);

        await openLoad(wrapper);

        expect(dialogIsOpen()).toBe(true);
        expect(inDialog('#load-file').exists()).toBe(true);
    });

    it('loads pasted JSON into the form, with numbers as numbers, and closes the dialog', async () => {
        wrapper = mountPage();

        await loadPasted(wrapper, oldRecipe);

        expect(inputValue(wrapper, 'recipe-id')).toBe(oldRecipe.recipeId);
        expect(inputValue(wrapper, 'recipe-name')).toBe('Alfredo Sauce');
        expect(inputValue(wrapper, 'keywords')).toBe('pasta, sauce');
        expect(inputValue(wrapper, 'ingredient-0-value')).toBe('0.25');
        expect(dialogIsOpen()).toBe(false);
    });

    it('loads a chosen file into the form, and keeps its file name', async () => {
        wrapper = mountPage();
        const file = new File([JSON.stringify({ ...oldRecipe, recipeName: 'Alfredo' })], 'alfredo-sauce.json',
            { type: 'application/json' });

        await wrapper.vm.loadFile(file);
        await flushPromises();

        expect(inputValue(wrapper, 'recipe-name')).toBe('Alfredo');
        expect(wrapper.text()).toContain('Loaded from alfredo-sauce.json');
    });

    it('checks a loaded file as that file, and downloads it under that name', async () => {
        wrapper = mountPage();
        const file = new File([JSON.stringify({ ...oldRecipe, recipeName: 'Alfredo' })], 'alfredo-sauce.json',
            { type: 'application/json' });
        await wrapper.vm.loadFile(file);

        await convert(wrapper);

        expect(recipesApi.validateRecipe).toHaveBeenCalledWith(expect.objectContaining({ recipeName: 'Alfredo' }),
            'alfredo-sauce.json');
        expect(wrapper.find('#file-name').text()).toBe('alfredo-sauce.json');
        expect(shownJson(wrapper)).not.toHaveProperty('fileName');
    });

    it('says what is wrong with pasted text that is not a recipe, and keeps the form and the dialog', async () => {
        wrapper = mountPage();
        await wrapper.find('#recipe-name').setValue('Kept');

        await pasteAndLoad(wrapper, '[1, 2]');

        expect(inDialog('#load-error').text()).toBe('This JSON is not one recipe. A recipe file holds one object.');
        expect(dialogIsOpen()).toBe(true);
        expect(inputValue(wrapper, 'recipe-name')).toBe('Kept');
    });

    it('converts the form to the recipe file, checks it, and shows the JSON', async () => {
        wrapper = mountPage();
        await loadPasted(wrapper, oldRecipe);

        await convert(wrapper);

        const recipe = { ...oldRecipe, yield: { kind: 'servings', value: 6 } };
        recipe.ingredients = [{ name: 'Butter', quantity: { kind: 'cups', value: 0.25 }, notes: '' }];
        recipe.steps = [{ id: 1, text: 'Melt the butter.' }];
        expect(recipesApi.validateRecipe).toHaveBeenCalledWith(recipe, undefined);
        expect(wrapper.find('#file-name').text()).toBe('alfredo-sauce.json');
        expect(shownJson(wrapper)).toEqual(recipe);
        expect(wrapper.find('#recipe-json').text()).toBe(JSON.stringify(recipe, null, 2));
        expect(wrapper.find('#recipe-problems').text()).toContain('No problems found');
    });

    it('shows each problem, and an error under its field', async () => {
        recipesApi.validateRecipe.mockResolvedValue({
            valid: false,
            problems: [{ path: 'recipeName', rule: 'recipeName', message: 'Give the recipe a name.', severity: 'error' }],
        });
        wrapper = mountPage();

        await wrapper.find('#check-recipe').trigger('click');
        await flushPromises();

        expect(wrapper.find('#recipe-problems').text()).toContain('1 error');
        expect(wrapper.find('#recipe-name-box').text()).toContain('Give the recipe a name.');
    });

    it('opens the form at the field a problem names', async () => {
        recipesApi.validateRecipe.mockResolvedValue({
            valid: true,
            problems: [{ path: 'keywords', rule: 'keywords', message: 'Use 2 to 5 keywords.', severity: 'warning' }],
        });
        Element.prototype.scrollIntoView = vi.fn();
        wrapper = mountPage();
        await convert(wrapper);
        expect(wrapper.find('#recipe-name').exists()).toBe(false);

        await wrapper.find('.recipe-problems__link').trigger('click');
        await flushPromises();

        expect(document.activeElement.id).toBe('keywords');
        expect(wrapper.find('#keywords-box').text()).toContain('Use 2 to 5 keywords.');
    });

    it('still shows the JSON, with a warning, when recipes-service does not answer', async () => {
        recipesApi.validateRecipe.mockRejectedValue(new ApiError('Network Error', null));
        wrapper = mountPage();
        await wrapper.find('#recipe-name').setValue('Toast');

        await convert(wrapper);

        expect(wrapper.find('#check-error').text()).toBe('Could not check this recipe: recipes-service did not answer.');
        expect(wrapper.find('#recipe-problems').exists()).toBe(false);
        expect(shownJson(wrapper).recipeName).toBe('Toast');
    });

    it('says what recipes-service answered when it refuses the check', async () => {
        recipesApi.validateRecipe.mockRejectedValue(new ApiError('Bad Request', 400));
        wrapper = mountPage();

        await convert(wrapper);

        expect(wrapper.find('#check-error').text()).toBe('Could not check this recipe: recipes-service answered 400.');
    });

    it('adds and deletes ingredients and steps', async () => {
        wrapper = mountPage();

        await wrapper.find('#add-ingredient').trigger('click');
        await wrapper.find('#add-step').trigger('click');
        await wrapper.find('#ingredient-1-name').setValue('Salt');
        await wrapper.find('#ingredient-0-delete').trigger('click');
        await wrapper.find('#step-1-delete').trigger('click');

        expect(wrapper.findAll('.ingredient-row')).toHaveLength(1);
        expect(inputValue(wrapper, 'ingredient-0-name')).toBe('Salt');
        expect(wrapper.findAll('.step-row')).toHaveLength(1);
    });

    it('suggests the standard units for an ingredient', () => {
        wrapper = mountPage();

        expect(wrapper.find('#ingredient-0-kind').attributes('list')).toBe('unit-suggestions');
        expect(wrapper.findAll('#unit-suggestions option').map(option => option.attributes('value')))
            .toContain('fluid ounces');
    });

    it('clears the form to a new recipe, with a new id', async () => {
        wrapper = mountPage();
        const firstId = inputValue(wrapper, 'recipe-id');
        await loadPasted(wrapper, oldRecipe);
        await convert(wrapper);

        await wrapper.find('#clear-draft').trigger('click');
        await flushPromises();

        expect(inputValue(wrapper, 'recipe-name')).toBe('');
        expect(inputValue(wrapper, 'recipe-id')).not.toBe(firstId);
        expect(inputValue(wrapper, 'recipe-id')).not.toBe(oldRecipe.recipeId);
        expect(wrapper.find('#recipe-problems').exists()).toBe(false);
    });

    it('copies the JSON', async () => {
        const writeText = vi.fn().mockResolvedValue();
        Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
        wrapper = mountPage();
        await loadPasted(wrapper, oldRecipe);
        await convert(wrapper);

        await wrapper.find('#copy-json').trigger('click');
        await flushPromises();

        expect(writeText).toHaveBeenCalledWith(wrapper.find('#recipe-json').text());
        expect(toast.success).toHaveBeenCalledWith('JSON copied');
    });

    it('says so when the browser refuses the clipboard', async () => {
        vi.spyOn(console, 'error').mockImplementation(() => {});
        const writeText = vi.fn().mockRejectedValue(new Error('denied'));
        Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
        toast.success.mockClear();
        wrapper = mountPage();
        await loadPasted(wrapper, oldRecipe);
        await convert(wrapper);

        await wrapper.find('#copy-json').trigger('click');
        await flushPromises();

        expect(toast.danger).toHaveBeenCalledWith('Unable to copy the JSON');
        expect(toast.success).not.toHaveBeenCalled();
    });

    it('downloads the JSON under the recipe file name', async () => {
        URL.createObjectURL = vi.fn(() => 'blob:recipe');
        URL.revokeObjectURL = vi.fn();
        const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function () {
            expect(this.download).toBe('alfredo-sauce.json');
            expect(this.href).toBe('blob:recipe');
        });
        wrapper = mountPage();
        await loadPasted(wrapper, oldRecipe);
        await convert(wrapper);

        await wrapper.find('#download-json').trigger('click');

        expect(click).toHaveBeenCalledTimes(1);
        expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:recipe');
    });

    it('cannot download a recipe that has no name to name its file', async () => {
        wrapper = mountPage();

        await convert(wrapper);

        expect(wrapper.find('#file-name').text()).toBe('Give the recipe a name to name its file');
        expect(wrapper.find('#download-json').attributes('disabled')).toBeDefined();
    });

    it('shows the delete buttons in the danger colour', () => {
        wrapper = mountPage();

        // Vuetify's name for the danger colour is error
        expect(wrapper.find('#ingredient-0-delete').classes()).toContain('text-error');
        expect(wrapper.find('#step-0-delete').classes()).toContain('text-error');
    });

    it('puts every label inside its field', () => {
        wrapper = mountPage();

        // A label above the field sits outside Vuetify's .v-field box
        expect(wrapper.find('#recipe-name-box .v-field').text()).toContain('Recipe name');
        expect(wrapper.find('#ingredient-0-kind-box .v-field').text()).toContain('Unit');
    });
});
