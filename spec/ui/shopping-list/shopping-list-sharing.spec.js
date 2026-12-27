import { test } from '../../helpers/ui/ui-test';

test.describe('Sharing the shopping list', () => {
    test('sends a link with the recipes, their scales and your own items', async ({ recipesPage, recipeDetailsPage, shoppingListPage }) => {
        await recipesPage.open();
        await recipesPage.chooseRecipe('recipe: soup');
        await recipesPage.openRecipe('recipe: soup');
        await recipeDetailsPage.scale('recipe: soup', 'by: 2');
        await recipeDetailsPage.checkScaled('recipe: soup', 'by: 2');
        await recipeDetailsPage.addToShoppingList('recipe: soup');
        await shoppingListPage.open();
        await shoppingListPage.copyLink();
        await shoppingListPage.clear('answer: clear');

        await shoppingListPage.openLink();

        await shoppingListPage.checkTookInShared();
        await shoppingListPage.checkListsIngredientsOf('recipes: soup');
    });

    test('asks whether to add to the list there is, or replace it', async ({ shoppingListPage }) => {
        await shoppingListPage.open('screen: phone');
        await shoppingListPage.addItem('item: Milk & honey');
        await shoppingListPage.copyLink();
        await shoppingListPage.removeItem('item: Milk & honey');
        await shoppingListPage.addItem('item: Bread');

        await shoppingListPage.openLink();
        await shoppingListPage.answerShared('answer: cancel');
        await shoppingListPage.checkLists('items: Bread');

        await shoppingListPage.openLink();
        await shoppingListPage.answerShared('answer: add');
        await shoppingListPage.checkLists('items: Bread, Milk & honey');

        await shoppingListPage.removeItem('item: Milk & honey');
        await shoppingListPage.openLink();
        await shoppingListPage.answerShared('answer: replace');
        await shoppingListPage.checkLists('items: Milk & honey');
    });

    test('copies what is still to buy as text', async ({ shoppingListPage }) => {
        await shoppingListPage.open();
        await shoppingListPage.addItem('item: Milk');
        await shoppingListPage.addItem('item: Bread');
        await shoppingListPage.addItem('item: Eggs');
        await shoppingListPage.tick('item: Bread');

        await shoppingListPage.copyText();

        await shoppingListPage.checkCopiedText('items: Eggs, Milk');
    });
});
