import { loadSessionList, saveSessionList } from '@/utils/session-list';

describe('session list', () => {
    beforeEach(() => sessionStorage.clear());

    it('gives back the list saved, in its order', () => {
        saveSessionList('some-key', ['pears', 'apples']);

        expect(loadSessionList('some-key')).toEqual(['pears', 'apples']);
    });

    it('keeps nothing for an empty list', () => {
        saveSessionList('some-key', ['pears']);
        saveSessionList('some-key', []);

        expect(sessionStorage.getItem('some-key')).toBeNull();
        expect(loadSessionList('some-key')).toEqual([]);
    });

    it.each(['["pears"', '"pears"', 'null'])('is empty when %s is saved', (saved) => {
        sessionStorage.setItem('some-key', saved);

        expect(loadSessionList('some-key')).toEqual([]);
    });
});
