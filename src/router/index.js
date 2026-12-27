import { createRouter, createWebHistory } from 'vue-router';

import DashboardPage from "@/components/views/DashboardPage.vue";
import RecipesPage from "@/components/views/RecipesPage.vue";
import RecipeDetailsPage from "@/components/views/RecipeDetailsPage.vue";
import RecipeEditorPage from "@/components/views/RecipeEditorPage.vue";
import ShoppingListPage from "@/components/views/ShoppingListPage.vue";
import WhatCanIMakePage from "@/components/views/WhatCanIMakePage.vue";

const routes = [
    {
        path: '/',
        name: 'dashboard',
        component: DashboardPage,
        meta: {},
    },
    {
        path: '/recipes',
        name: 'recipes-list',
        component: RecipesPage,
        meta: {},
    },
    {
        path: '/recipes/:recipeId',
        name: 'recipe-details',
        component: RecipeDetailsPage,
        meta: {},
    },
    {
        path: '/what-can-i-make',
        name: 'what-can-i-make',
        component: WhatCanIMakePage,
        meta: {},
    },
    {
        path: '/shopping-list',
        name: 'shopping-list',
        component: ShoppingListPage,
        meta: {},
    },
    {
        path: '/recipe-editor',
        name: 'recipe-editor',
        component: RecipeEditorPage,
        meta: {},
    },
];

const router = createRouter({
    history: createWebHistory('/apps/voracious-appetite/'),
    routes
});

export default router;
