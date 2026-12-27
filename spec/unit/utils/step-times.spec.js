import { stepTimes } from '@/utils/step-times';

const MINUTE = 60;
const HOUR = 60 * MINUTE;

describe('step times', () => {
    // As the recipes in my-recipes word them
    it.each([
        ['Bake for 110 minutes.', '110 minutes', 110 * MINUTE, 0],
        ['Rest 5 min', '5 min', 5 * MINUTE, 0],
        ['Whisk ~10 minutes', '10 minutes', 10 * MINUTE, 0],
        ['Fry for 45 to 60 seconds', '45 to 60 seconds', 45, 15],
        ['Simmer 10-15 minutes', '10-15 minutes', 10 * MINUTE, 5 * MINUTE],
        ['Simmer 5–7 minutes', '5–7 minutes', 5 * MINUTE, 2 * MINUTE],
        ['Braise 2-2.5 hours', '2-2.5 hours', 2 * HOUR, 30 * MINUTE],
        ['Stir 30 seconds - 1 minute', '30 seconds - 1 minute', 30, 30],
        ['Bake 50 minutes to 1 hour', '50 minutes to 1 hour', 50 * MINUTE, 10 * MINUTE],
        ['Boil 1 1/2 minutes', '1 1/2 minutes', 90, 0],
        ['Rise 1 ½ hours', '1 ½ hours', 90 * MINUTE, 0],
        ['Rise ½ hour', '½ hour', 30 * MINUTE, 0],
        ['Roast 3.5 hours', '3.5 hours', 3.5 * HOUR, 0],
        ['Bake 1 hour and 15 minutes', '1 hour and 15 minutes', 75 * MINUTE, 0],
        ['Bake an hour and 20 minutes', 'an hour and 20 minutes', 80 * MINUTE, 0],
        ['Cook 1 full minute', '1 full minute', MINUTE, 0],
        ['Cook 8 more minutes', '8 more minutes', 8 * MINUTE, 0],
        ['Cook an additional 25-30 minutes', '25-30 minutes', 25 * MINUTE, 5 * MINUTE],
        ['Use a 20–30 minute natural release', '20–30 minute', 20 * MINUTE, 10 * MINUTE],
        ['Cook another minute', 'another minute', MINUTE, 0],
        ['Cook one minute', 'one minute', MINUTE, 0],
        ['Chill for an hour', 'an hour', HOUR, 0],
        ['Chill for half an hour', 'half an hour', 30 * MINUTE, 0],
        ['Bake until golden (30-45 min)', '30-45 min', 30 * MINUTE, 15 * MINUTE],
        ['Cool 10 minutes before serving', '10 minutes', 10 * MINUTE, 0],
        ['Cook 4 hours', '4 hours', 4 * HOUR, 0],
    ])('reads "%s"', (step, text, seconds, extraSeconds) => {
        expect(stepTimes(step)).toEqual([{ text, seconds, extraSeconds }]);
    });

    it.each([
        'Stir for a few minutes',
        'Broil for an additional few minutes',
        'Chill for several hours, or overnight',
        'Rest for 2 days',
        'Cook on low for 6-8 hours',
        'Refrigerate 4 1/2 hours',
        'At the 45 minute mark, stir',
        'During the last minute, add the oil',
        'At the last 3 minutes of baking, uncover',
        "30 minutes before it's done, mix the glaze",
        'Brush the top of a second tortilla',
        'Give it a second',
        'Add 10 minced cloves, and 2 secret herbs',
        'Heat to 350 for the pan',
    ])('finds no time in "%s"', (step) => {
        expect(stepTimes(step)).toEqual([]);
    });

    it('finds each time in a step once, in order', () => {
        expect(stepTimes('Fry 2 minutes, flip, fry 2 minutes, then rest 10 minutes.').map(({ text }) => text))
            .toEqual(['2 minutes', '10 minutes']);
    });
});
