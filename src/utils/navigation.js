/**
 * The side drawer's one section, and its links, in order, as FrAppShell
 * takes them. Each link's value is its route's name. The section has no
 * label: a heading would only add a way to collapse five links
 */
export const sections = [
    {
        items: [
            { value: 'dashboard', title: 'Home', icon: 'mdi-home', to: '/' },
            { value: 'recipes-list', title: 'Recipes', icon: 'mdi-silverware-fork-knife', to: '/recipes' },
            { value: 'what-can-i-make', title: 'What can I make?', icon: 'mdi-fridge', to: '/what-can-i-make' },
            { value: 'shopping-list', title: 'Shopping list', icon: 'mdi-cart', to: '/shopping-list' },
            { value: 'recipe-editor', title: 'Recipe editor', icon: 'mdi-file-document-edit', to: '/recipe-editor' },
        ],
    },
];

const links = sections.flatMap(section => section.items);

/**
 * The value of the link the path is at, or under: a recipe's page is under
 * Recipes. Home is only ever its own path, since every path is under '/'.
 * Empty for a path under none of them
 */
export function activeViewFor(path) {
    const link = links
        .filter(item => path === item.to || (item.to !== '/' && path.startsWith(`${item.to}/`)))
        .sort((a, b) => b.to.length - a.to.length)[0];
    return link?.value ?? '';
}

/**
 * The breadcrumbs for the path, as FrBreadcrumbs takes them: the page's own
 * link, and on a recipe's page Recipes (a link back to the list) and then
 * the recipe. `recipe` is the one the store last loaded; it names the crumb
 * only once it's this page's, so until its page has loaded it, or when it
 * can't be, the trail stops at Recipes. Empty for a path under no link
 */
export function crumbsFor(path, recipe) {
    const link = links.find(item => item.value === activeViewFor(path));
    if (!link) {
        return [];
    }

    const crumbs = path === link.to
        ? [{ title: link.title }]
        : [{ title: link.title, to: link.to }];
    if (path !== link.to && recipe && path === `${link.to}/${recipe.recipeId}`) {
        crumbs.push({ title: recipe.recipeName });
    }

    return crumbs;
}
