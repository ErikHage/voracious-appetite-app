import { clockText, moreText } from '@/utils/timer-text';

describe('timer text', () => {
    it.each([[0, '0:00'], [9, '0:09'], [65, '1:05'], [600, '10:00'], [3600, '1:00:00'], [3909, '1:05:09']])(
        'shows %i seconds as %s', (seconds, text) => {
            expect(clockText(seconds)).toBe(text);
        });

    it.each([[60, '1 more minute'], [300, '5 more minutes'], [90, '90 more seconds'], [3600, '1 more hour'], [5400, '90 more minutes']])(
        'offers %i seconds as "%s"', (seconds, text) => {
            expect(moreText(seconds)).toBe(text);
        });
});
