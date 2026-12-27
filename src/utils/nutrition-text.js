/**
 * A recipe's nutrition on one line, for paper and for a copy:
 * "Nutrition per serving (0.75 cup): 225 calories, 9.4 g fat, ...".
 *
 * Only what the recipe gives, and '' when it gives nothing. It says "per
 * serving", as scaling a recipe doesn't change these numbers.
 */
export function nutritionText(nutrition) {
    const { servingSize, calories, fats, carbohydrates, sugars, protein } = nutrition ?? {};
    const amounts = [
        [calories, 'calories'],
        [fats, 'g fat'],
        [carbohydrates, 'g carbs'],
        [sugars, 'g sugars'],
        [protein, 'g protein'],
    ]
        .filter(([value]) => value != null)
        .map(([value, unit]) => `${value} ${unit}`);

    if (amounts.length === 0) {
        return '';
    }

    const size = servingSize?.value == null ? '' : `${servingSize.value} ${servingSize.type ?? ''}`.trim();
    // "per serving (1 serving)" would say it twice
    const per = size === '' || size === '1 serving' ? 'per serving' : `per serving (${size})`;

    return `Nutrition ${per}: ${amounts.join(', ')}`;
}
