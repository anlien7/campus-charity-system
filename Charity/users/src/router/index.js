import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import HelpView from '../views/HelpView.vue'
import DonateView from '../views/DonateView.vue'
import PublicityView from '../views/PublicityView.vue'
import MyRequestsView from '../views/MyRequestsView.vue'
import MyDonationsView from '../views/MyDonationsView.vue'
import ProjectDetailView from '../views/ProjectDetailView.vue'

// 👇👇👇 重点检查：你的文件名到底是 MyFundsView.vue 还是 WithdrawView.vue？
// 请确保 src/views/ 目录下确实有 MyFundsView.vue 这个文件！
import MyFundsView from '../views/MyFundsView.vue' 

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: HomeView
    },
    {
      path: '/help',
      name: 'help',
      component: HelpView
    },
    {
      path: '/donate',
      name: 'donate',
      component: DonateView
    },
    {
      path: '/my-requests',
      name: 'my-requests',
      component: MyRequestsView
    },
    {
      path: '/my-donations',
      name: 'my-donations',
      component: MyDonationsView
    },
    {
      path: '/publicity',
      name: 'publicity',
      component: PublicityView
    },
    
    // 👇👇👇 这就是报错找不到的那一段，必须确保它存在 👇👇👇
    {
      path: '/my-funds',     // 路径必须是 /my-funds
      name: 'my-funds',
      component: MyFundsView
    },
    // 👆👆👆 结束 👆👆👆

    {
      path: '/project/:id',
      name: 'project-detail',
      component: ProjectDetailView,
      meta: { title: '项目详情' }
    }
  ],
  scrollBehavior() {
    return { top: 0 }
  }
})

export default router