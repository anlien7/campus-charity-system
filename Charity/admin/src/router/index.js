import { createRouter, createWebHistory } from 'vue-router'
import Login from '../views/Login.vue'
import Layout from '../layout/Layout.vue'
import Dashboard from '../views/Dashboard.vue'
import AuditView from '../views/AuditView.vue'
import ProjectView from '../views/ProjectView.vue'
import UsersView from '../views/UsersView.vue'
import FinanceView from '../views/FinanceView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/login',
      name: 'Login',
      component: Login
    },
    {
      path: '/',
      component: Layout,
      // 路由守卫：只有登录了才能进 Layout 里的页面
      beforeEnter: (to, from, next) => {
        if (!localStorage.getItem('adminToken')) {
          next('/login')
        } else {
          next()
        }
      },
      children: [
        {
          path: '', // 默认首页
          name: 'dashboard',
          component: Dashboard
        },
        // 后续在这里添加 'audit', 'projects' 等页面nside children array ...
        {
          path: '/audit',
          name: 'audit',
          component: AuditView // 替换掉原来的 Dashboard
        },
// ... inside children array ...
        {
          path: '/users',
          name: 'users',
          component: UsersView
        },
// ... inside children array ...
        {
          path: '/projects',
          name: 'projects',
          component: ProjectView // 替换掉原来的 Dashboard
        },
        // ... inside children array ...
        {
          path: '/finance',
          name: 'finance',
          component: FinanceView // 替换掉 Dashboard
        },
      ]
    }
  ]
})

export default router