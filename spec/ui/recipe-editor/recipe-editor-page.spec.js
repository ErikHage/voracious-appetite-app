import { test } from '../../helpers/ui/ui-test';

test.describe('Recipe editor', () => {
    test('opens from the drawer', async ({ recipesPage, recipeEditorPage }) => {
        await recipesPage.open();

        await recipesPage.nav.goToRecipeEditor();

        await recipeEditorPage.checkIsShown();
        await recipeEditorPage.nav.checkMarks('link: recipe editor');
    });

    test('turns a recipe typed into the form into its file, and finds nothing wrong', async ({ recipeEditorPage }) => {
        await recipeEditorPage.open();
        await recipeEditorPage.fillIn('recipe: fries');

        await recipeEditorPage.convertToJson();

        await recipeEditorPage.checkFindsNoProblems();
        await recipeEditorPage.checkJsonShows('recipe: fries');
    });

    test('downloads the file under its file name', async ({ recipeEditorPage }) => {
        await recipeEditorPage.open();
        await recipeEditorPage.fillIn('recipe: fries');
        await recipeEditorPage.convertToJson();

        await recipeEditorPage.checkDownloads('recipe: fries');
    });

    test('copies the file, and says so', async ({ recipeEditorPage }) => {
        await recipeEditorPage.open();
        await recipeEditorPage.fillIn('recipe: fries');
        await recipeEditorPage.convertToJson();

        await recipeEditorPage.checkCopies('recipe: fries');
    });

    test('says so when the browser refuses the copy', async ({ recipeEditorPage }) => {
        await recipeEditorPage.open();
        await recipeEditorPage.fillIn('recipe: fries');
        await recipeEditorPage.convertToJson();

        await recipeEditorPage.checkSaysCopyWasRefused();
    });

    test('fixes the numbers and the step numbers of an old recipe file', async ({ recipeEditorPage }) => {
        await recipeEditorPage.open();
        await recipeEditorPage.loadOldRecipeFile('recipe: flounder');

        await recipeEditorPage.convertToJson();

        await recipeEditorPage.checkFindsNoProblems();
        await recipeEditorPage.checkJsonShows('recipe: flounder');
    });

    test('keeps the name of a loaded file, though the recipe name gives another', async ({ recipeEditorPage }) => {
        await recipeEditorPage.open();
        await recipeEditorPage.loadOldRecipeFile('recipe: flounder', 'as file: flounder-old.json');

        await recipeEditorPage.convertToJson();

        await recipeEditorPage.checkJsonShows('recipe: flounder');
        await recipeEditorPage.checkDownloads('recipe: flounder');
    });

    test('reports a broken rule, and goes to its field', async ({ recipeEditorPage }) => {
        await recipeEditorPage.open();
        await recipeEditorPage.fillIn('recipe: fries', 'flaw: no yield');
        await recipeEditorPage.convertToJson();
        await recipeEditorPage.checkReports('severity: error', 'path: yield.value');

        await recipeEditorPage.goToProblem('path: yield.value');

        await recipeEditorPage.checkFieldHasFocus('field: Yield');
    });

    test('reports a source link with no source, and goes to its field', async ({ recipeEditorPage }) => {
        await recipeEditorPage.open();
        await recipeEditorPage.fillIn('recipe: fries', 'flaw: no source name');
        await recipeEditorPage.convertToJson();
        await recipeEditorPage.checkReports('severity: error', 'path: source.name');

        await recipeEditorPage.goToProblem('path: source.name');

        await recipeEditorPage.checkFieldHasFocus('field: Source');
    });

    test('still makes the file when recipes-service does not answer', async ({ recipeEditorPage }) => {
        await recipeEditorPage.open();
        await recipeEditorPage.fillIn('recipe: fries');
        await recipeEditorPage.loseRecipesService();

        await recipeEditorPage.convertToJson();

        await recipeEditorPage.checkSaysRecipesServiceDidNotAnswer();
        await recipeEditorPage.checkJsonShows('recipe: fries');
    });

    test('keeps the draft through a reload', async ({ recipeEditorPage }) => {
        await recipeEditorPage.open();
        await recipeEditorPage.fillIn('recipe: fries');

        await recipeEditorPage.reload();

        await recipeEditorPage.checkFormHolds('recipe: fries');
    });
});
