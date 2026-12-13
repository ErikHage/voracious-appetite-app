import axios from "axios";

import { withApiErrorHandling } from './error-handler';
import { recipeServiceBaseUrl } from '@/utils/constants';

async function getRecipes() {
    try {
        const response = await axios.get(`${recipeServiceBaseUrl.v0}/recipes`);
        return response.data;
    } catch (err) {
        console.log('Error fetching recipes');
        throw err;
    }
}

// `scale` is 1, 2 or 3. Without it, the service sends the recipe as saved
async function getRecipeById(recipeId, scale) {
    try {
        const url = `${recipeServiceBaseUrl.v0}/recipes/${recipeId}`;
        const response = scale === undefined
            ? await axios.get(url)
            : await axios.get(url, { params: { scale } });
        return response.data;
    } catch (err) {
        console.log(`Error fetching recipe with id: ${recipeId}`);
        throw err;
    }
}

// `{ valid, problems }`: what breaks my-recipes' standards. The service saves nothing
async function validateRecipe(recipe) {
    try {
        const response = await axios.post(`${recipeServiceBaseUrl.v0}/recipes/validate`, recipe);
        return response.data;
    } catch (err) {
        console.log('Error validating a recipe');
        throw err;
    }
}

export default {
    getRecipes: withApiErrorHandling(getRecipes),
    getRecipeById: withApiErrorHandling(getRecipeById),
    validateRecipe: withApiErrorHandling(validateRecipe),
};
