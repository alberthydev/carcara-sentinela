import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '@/views/HomeView.vue'
import CadastroVisitanteView from '@/views/userRegisterView.vue'
import UserLoginView from '@/views/userLoginView.vue'
import DashboardMain from '../views/DashboardMainView.vue'
import { getAuthToken, getAuthUser } from '@/utils/authStorage'
import ResetPasswordView from '@/views/ResetPasswordView.vue'
import { modoApresentacao, sessaoDemo } from '@/demo/apresentacao'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  scrollBehavior(to, from, savedPosition) {
    if (to.name === 'apresentacaoDemo' && to.hash === '#requisitos-locais') {
      return savedPosition ?? { el: to.hash, top: 24 }
    }
    if (to.name === 'apresentacaoDemo' || from.name === 'apresentacaoDemo') {
      return savedPosition ?? { top: 0 }
    }
  },
  routes: [
    {
      path: '/',
      name: 'home',
      component: HomeView,
    },
    {
      path: '/apresentacao-demo',
      alias: '/demo',
      name: 'apresentacaoDemo',
      component: () => import('@/views/ApresentacaoDemoView.vue'),
    },
    {
      path: '/login',
      name: 'userLogin',
      component: UserLoginView,
    },
    {
      path: '/register',
      name: 'userRegister',
      component: CadastroVisitanteView,
    },
    {
      path: '/reset-password',
      name: 'resetPassword',
      component: ResetPasswordView,
    },
    {
      path: '/dashboard',
      name: 'Interno',
      component: DashboardMain,
      meta: { requiresAuth: true },
    },
    {
      path: '/dashboard/demo-portaria',
      name: 'demoPortaria',
      component: () => import('@/demo/PortariaDemo.vue'),
      props: { dentroDoSistema: true },
      meta: { requiresAuth: true, requiresDev: true },
    },
  ],
})

router.beforeEach((to) => {
  const token = getAuthToken()
  const perfil = getAuthUser()?.tipo
  const demoAtiva = modoApresentacao && token === sessaoDemo && perfil === 'demo'
  const autenticado = modoApresentacao ? demoAtiva : Boolean(token)

  if (modoApresentacao && (to.name === 'userRegister' || to.name === 'resetPassword')) {
    return { name: 'userLogin' }
  }

  if (to.meta.requiresAuth && !autenticado) {
    return '/login'
  }

  if (to.meta.requiresDev && (modoApresentacao || perfil !== 'dev')) {
    return { name: 'Interno' }
  }

  if ((to.name === 'userLogin' || to.name === 'userRegister') && autenticado) {
    return '/dashboard'
  }

  return true
})

export default router
