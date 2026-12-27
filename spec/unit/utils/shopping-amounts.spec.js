import { fractionText, totalText } from '@/utils/shopping-amounts';

const amounts = text => text.split(',').filter(Boolean).map((part) => {
    const [value, ...kind] = part.trim().split(' ');
    return { value: Number(value), kind: kind.join(' ') };
});

describe('fractionText', () => {
    it.each([
        [2, '2'], [0.5, '1/2'], [1.5, '1 1/2'], [0.33, '1/3'], [2.67, '2 2/3'], [0.125, '1/8'], [0.99, '1'], [0.06, '0.06'], [1.43, '1.43'],
    ])('writes %s as %s', (value, text) => {
        expect(fractionText(value)).toBe(text);
    });
});

describe('totalText', () => {
    it.each([
        ['adds amounts of one unit', '1 cups, 0.5 cups', '1 1/2 cups'],
        ['takes 0.33 as a third', '0.33 cups, 0.33 cups, 0.33 cups', '1 cups'],
        ['keeps one unit as it is, however much there is', '8 tablespoons, 8 tablespoons', '16 Tbsp'],
        ['adds a volume to a volume', '1 cups, 4 tablespoons', '1 1/4 cups'],
        ['spreads a total over units that hold it exactly', '1 cups, 2 tablespoons, 1 teaspoons', '1 cups + 2 Tbsp + 1 tsp'],
        ['spreads thirds and quarters, which make no plain fraction', '0.33 cups, 0.25 cups', '1/2 cups + 1 Tbsp + 1 tsp'],
        ['adds a weight to a weight', '1 pounds, 8 ounces', '1 1/2 lb'],
        ['never turns a volume or grams into a weight', '1 cups, 4 ounces, 100 grams', '1 cups + 4 oz + 100 g'],
        ['sets units it does not know side by side', '1.5 cups, 1 sticks, 1 sticks', '1 1/2 cups + 2 sticks'],
        ['adds a count with no unit', '1 , 2 ', '3'],
        ['leaves out no amount', '0 , 1 teaspoons', '1 tsp'],
        ['is empty when there is no amount at all', '0 , 0 pinches', ''],
        ['is empty for nothing', '', ''],
    ])('%s', (_, given, total) => {
        expect(totalText(amounts(given))).toBe(total);
    });
});
