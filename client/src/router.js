import { createRouter, createWebHistory } from 'vue-router';
import VocabPage from './view/VocabPage.vue';
import TestPage from './view/TestPage.vue';

const routes = [
  { path: '/', component: VocabPage },
  { path: '/test', component: TestPage }
];

const router = createRouter({
  history: createWebHistory(),
  routes
});

export default router;
