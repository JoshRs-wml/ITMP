import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('../views/login/index.vue'),
    meta: { public: true }
  },
  {
    path: '/',
    component: () => import('../layout/index.vue'),
    children: [
      { path: '', redirect: '/dashboard' },
      { path: '/dashboard', name: '工作台', component: () => import('../views/dashboard/index.vue'), meta: { title: '工作台' } },
      { path: '/user', name: '用户管理', component: () => import('../views/user/index.vue'), meta: { title: '用户管理' } },
      { path: '/product', name: '产品管理', component: () => import('../views/product/index.vue'), meta: { title: '产品管理' } },
      { path: '/project', name: '项目管理', component: () => import('../views/project/index.vue'), meta: { title: '项目管理' } },
      { path: '/requirement', name: '需求管理', component: () => import('../views/requirement/index.vue'), meta: { title: '需求管理' } },
      { path: '/task', name: '任务管理', component: () => import('../views/task/index.vue'), meta: { title: '任务管理' } },
      { path: '/version', name: '版本管理', component: () => import('../views/version/index.vue'), meta: { title: '版本管理' } }
    ]
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach((to, from, next) => {
  const authStore = useAuthStore()
  if (to.meta.public) {
    next()
    return
  }
  if (!authStore.token) {
    next('/login')
    return
  }
  next()
})

export default router
