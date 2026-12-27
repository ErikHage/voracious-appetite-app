import { createPinia } from 'pinia';
import { useSavedRecipesStore } from '@/store/saved-recipes';

describe('saved recipes store', () => {
    // As a page load, or another tab, makes it
    const load = () => useSavedRecipesStore(createPinia());

    beforeEach(() => localStorage.clear());

    it('starts with nothing', () => {
        expect(load().favourites).toEqual([]);
        expect(load().recentlyViewed).toEqual([]);
    });

    it('adds and removes a favourite, and remembers', () => {
        const store = load();

        store.toggleFavourite('soup');
        store.toggleFavourite('stew');
        expect(store.isFavourite('soup')).toBe(true);
        expect(load().favourites).toEqual(['soup', 'stew']);

        store.toggleFavourite('soup');
        expect(store.isFavourite('soup')).toBe(false);
        expect(load().favourites).toEqual(['stew']);
    });

    it('remembers the last 8 recipes viewed, the latest first and each once', () => {
        const store = load();

        ['1', '2', '3', '4', '5', '6', '7', '8', '9', '4'].forEach(id => store.noteViewed(id));

        expect(store.recentlyViewed).toEqual(['4', '9', '8', '7', '6', '5', '3', '2']);
        expect(load().recentlyViewed).toEqual(store.recentlyViewed);
    });

    it('keeps what another tab has saved meanwhile', () => {
        const here = load();
        const there = load();
        there.toggleFavourite('soup');

        here.toggleFavourite('stew');

        expect(load().favourites).toEqual(['soup', 'stew']);
    });

    it('does what the heart shown says, though another tab has done it already', () => {
        const here = load();
        load().toggleFavourite('soup');

        here.toggleFavourite('soup');

        expect(load().favourites).toEqual(['soup']);
    });

    it.each(['{oops', '"soup"', 'null'])('starts with nothing when %s is saved', (saved) => {
        localStorage.setItem('voracious-appetite.favourites', saved);

        expect(load().favourites).toEqual([]);
    });

    it('works without storage until the page is left', () => {
        const setItem = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('full'); });
        const store = load();

        store.toggleFavourite('soup');

        expect(store.isFavourite('soup')).toBe(true);
        setItem.mockRestore();
    });
});
