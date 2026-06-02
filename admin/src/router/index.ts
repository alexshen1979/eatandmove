import { createRouter, createWebHashHistory } from 'vue-router';
import { useAdminStore } from '@/store/admin';

const routes = [
  { path: '/login', component: () => import('@/views/login/index.vue'), meta: { noAuth: true } },
  {
    path: '/',
    component: () => import('@/views/layout/index.vue'),
    redirect: '/dashboard',
    children: [
      { path: 'dashboard', component: () => import('@/views/dashboard/index.vue'), meta: { title: '数据大盘' } },
      { path: 'users', component: () => import('@/views/users/index.vue'), meta: { title: '用户管理' } },
      { path: 'orders', component: () => import('@/views/orders/index.vue'), meta: { title: '订单管理' } },
      { path: 'tasks', component: () => import('@/views/tasks/index.vue'), meta: { title: '每日任务' } },
      { path: 'rescue', component: () => import('@/views/rescue/index.vue'), meta: { title: '救回来模板' } },
      { path: 'buddies', component: () => import('@/views/buddies/index.vue'), meta: { title: '搭子监督' } },
      { path: 'checkins', component: () => import('@/views/checkins/index.vue'), meta: { title: '打卡与提醒' } },
      { path: 'settings', component: () => import('@/views/settings/index.vue'), meta: { title: '商业与配置' } },
    ],
  },
];

const router = createRouter({
  history: createWebHashHistory(),
  routes,
});

router.beforeEach((to, _from, next) => {
  const store = useAdminStore();
  if (to.meta.noAuth || store.token) next();
  else next('/login');
});

export default router;
