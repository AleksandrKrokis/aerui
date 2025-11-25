import { createRouter, createWebHistory } from 'vue-router';

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      redirect: '/browser',
    },
    {
      path: '/browser',
      name: 'browser',
      component: () => import('../views/BrowserView.vue'),
    },
    {
      path: '/monitoring',
      name: 'monitoring',
      component: () => import('../views/MonitoringView.vue'),
    },
    {
      path: '/query',
      name: 'query',
      component: () => import('../views/QueryView.vue'),
    },
  ],
});

export default router;
