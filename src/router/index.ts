import { createRouter, createWebHistory } from 'vue-router'
import DorksenseHome from '@/views/DorksenseHome.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'dorksense',
      component: DorksenseHome,
      meta: { title: 'dorksense' },
    },
    {
      path: '/circuit',
      name: 'circuit',
      component: () => import('@/views/CircuitLabView.vue'),
      meta: { title: 'dorksense // CIRCUIT LAB' },
    },
    {
      path: '/synth',
      name: 'synth',
      component: () => import('@/views/KineticSynthView.vue'),
      meta: { title: 'dorksense // 浏览器音乐合成器玩具' },
    },
    {
      path: '/mono-os',
      name: 'mono-os',
      component: () => import('@/views/MonoOsView.vue'),
      meta: { title: 'dorksense // 反模板企业级组件系统' },
    },
    {
      path: '/ticket',
      name: 'ticket',
      component: () => import('@/views/HyperTicketView.vue'),
      meta: { title: 'dorksense // 地下音乐节撕票' },
    },
    {
      path: '/foundry',
      name: 'foundry',
      component: () => import('@/views/TypeFoundryView.vue'),
      meta: { title: 'dorksense // 可变字体动态海报商店' },
    },
    {
      path: '/:pathMatch(.*)*',
      redirect: '/',
    },
  ],
  scrollBehavior(to) {
    if (to.hash) {
      return { el: to.hash, behavior: 'smooth' }
    }
    return { top: 0 }
  },
})

router.afterEach((to) => {
  document.title = String(to.meta.title || 'dorksense')
})

export default router
