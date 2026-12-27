import { nutritionText } from '@/utils/nutrition-text';

const nutrition = {
    servingSize: { type: 'cup', value: 0.75 },
    calories: 225, fats: 9.4, carbohydrates: 32.6, sugars: 8.4, protein: 2.7,
};

describe('nutritionText', () => {
    it('gives every value on one line, with the serving size', () => {
        expect(nutritionText(nutrition)).toBe(
            'Nutrition per serving (0.75 cup): 225 calories, 9.4 g fat, 32.6 g carbs, 8.4 g sugars, 2.7 g protein');
    });

    it.each([
        ['is one serving', { type: 'serving', value: 1 }],
        ['has no value', { type: '', value: null }],
        ['is missing', undefined],
    ])('names no size when it %s', (_, servingSize) => {
        expect(nutritionText({ servingSize, calories: 225 })).toBe('Nutrition per serving: 225 calories');
    });

    it('leaves out what is unknown but keeps zeros', () => {
        expect(nutritionText({ calories: 0, fats: null, protein: 3 })).toBe('Nutrition per serving: 0 calories, 3 g protein');
    });

    it.each([[{}], [undefined], [{ servingSize: { type: 'cup', value: 1 } }]])('is empty for %j', (nothing) => {
        expect(nutritionText(nothing)).toBe('');
    });
});
