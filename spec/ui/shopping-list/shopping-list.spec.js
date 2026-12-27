import { test } from '../../helpers/ui/ui-test';

test.describe('Shopping list', () => {
    test('has a recipe\'s ingredients at the scale shown, also after a reload', async ({ recipesPage, recipeDetailsPage, shoppingListPage }) => {
        await recipesPage.open();
        await recipesPage.chooseRecipe('recipe: soup');
        await recipesPage.openRecipe('recipe: soup');
        await recipeDetailsPage.scale('recipe: soup', 'by: 2');
        await recipeDetailsPage.checkScaled('recipe: soup', 'by: 2');

        await recipeDetailsPage.addToShoppingList('recipe: soup');
        await recipeDetailsPage.nav.goToShoppingList();

        await shoppingListPage.checkListsIngredientsOf('recipes: soup');
        await shoppingListPage.reload();
        await shoppingListPage.checkListsIngredientsOf('recipes: soup');

        await shoppingListPage.openRecipe('recipe: soup');
        await recipeDetailsPage.checkScaled('recipe: soup', 'by: 2');
    });

    test('puts recipes together, and lets one go again', async ({ recipesPage, recipeDetailsPage, shoppingListPage }) => {
        await recipesPage.open();
        await recipesPage.chooseRecipe('recipe: soup');
        await recipesPage.chooseRecipe('recipe: stew');
        await recipesPage.openRecipe('recipe: soup');
        await recipeDetailsPage.addToShoppingList('recipe: soup');
        await recipeDetailsPage.nav.goToRecipes();
        await recipesPage.openRecipe('recipe: stew');
        await recipeDetailsPage.addToShoppingList('recipe: stew');

        await shoppingListPage.open();
        await shoppingListPage.checkListsIngredientsOf('recipes: soup, stew');

        await shoppingListPage.removeRecipe('recipe: soup');
        await shoppingListPage.checkListsIngredientsOf('recipes: stew');
    });

    test('takes your own items, and puts the ticked ones last', async ({ shoppingListPage }) => {
        await shoppingListPage.open('screen: phone');
        await shoppingListPage.addItem('item: Milk');
        await shoppingListPage.addItem('item: Bread');
        await shoppingListPage.addItem('item: Paper towels');
        await shoppingListPage.checkLists('items: Bread, Milk, Paper towels');

        await shoppingListPage.tick('item: Bread');
        await shoppingListPage.removeItem('item: Milk');

        await shoppingListPage.checkLists('items: Paper towels, Bread');
        await shoppingListPage.reload();
        await shoppingListPage.checkItem('item: Bread', 'expect: ticked');
        await shoppingListPage.checkItem('item: Paper towels', 'expect: not ticked');
    });

    test('clears only once you are sure', async ({ shoppingListPage }) => {
        await shoppingListPage.open();
        await shoppingListPage.checkIsEmpty();
        await shoppingListPage.addItem('item: Milk');

        await shoppingListPage.clear('answer: cancel');
        await shoppingListPage.checkLists('items: Milk');

        await shoppingListPage.clear('answer: clear');
        await shoppingListPage.checkIsEmpty();
    });
});
