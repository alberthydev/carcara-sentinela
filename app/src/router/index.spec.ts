import { mount } from '@vue/test-utils'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import App from '@/App.vue'
import { clearAuth, saveAuth } from '@/utils/authStorage'
import router from './index'

describe('rota interna da demonstração da portaria', () => {
  beforeEach(async () => {
    clearAuth()
    await router.push('/')
  })

  it('encaminha sessões anônimas para o login', async () => {
    await router.push('/dashboard/demo-portaria')
    expect(router.currentRoute.value.name).toBe('userLogin')
  })

  it('encaminha outros perfis para o painel', async () => {
    saveAuth('sessao-teste', { tipo: 'seguranca' }, false)
    await router.push('/dashboard/demo-portaria')
    expect(router.currentRoute.value.name).toBe('Interno')
  })

  it('abre a demo a partir do painel com o perfil Dev', async () => {
    saveAuth('sessao-teste', { tipo: 'dev', nome: 'Desenvolvedor de teste' }, false)
    await router.push({ name: 'Interno' })
    vi.stubGlobal('fetch', vi.fn(async (url: string) => {
      if (url.endsWith('/configuracao')) return Response.json({ totalVagas: 20, camada: 1 })
      return new Response(null, { status: 503 })
    }))
    const tela = mount(App, { global: { plugins: [router] } })
    try {
      await nextTick()
      const menu = tela.findAll('button').find(botao => botao.text() === 'Ferramentas Dev')
      if (!menu) throw new Error('Menu Ferramentas Dev ausente')
      await menu.trigger('click')
      const abrir = tela.get('a[href="/dashboard/demo-portaria"]')
      expect(abrir.text()).toBe('Abrir demo da portaria')
      await abrir.trigger('click')
      await vi.waitFor(() => expect(tela.text()).toContain('Controle de acesso veicular'))

      const voltar = tela.get('a[href="/dashboard"]')
      expect(voltar.text()).toBe('Voltar ao painel')
      await voltar.trigger('click')
      await vi.waitFor(() => expect(router.currentRoute.value.name).toBe('Interno'))
    } finally {
      tela.unmount()
      vi.unstubAllGlobals()
    }
  })
})
