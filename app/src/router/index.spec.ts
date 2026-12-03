import { mount } from '@vue/test-utils'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import App from '@/App.vue'
import { clearAuth, saveAuth } from '@/utils/authStorage'
import router from './index'

it('apresenta a demonstração entre a página inicial e o login', async () => {
  clearAuth()
  await router.push({ name: 'home' })
  const rolar = vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
  const tela = mount(App, { global: { plugins: [router] } })
  try {
    const demonstracao = tela.get('a[href="/apresentacao-demo"]')
    expect(demonstracao.text()).toBe('ACESSAR DEMO')
    await demonstracao.trigger('click')
    await vi.waitFor(() => expect(tela.text()).toContain('Implantação local ou em nuvem'))
    expect(tela.text()).toContain('licença mensal ou anual')
    expect(router.currentRoute.value.name).toBe('apresentacaoDemo')
    await vi.waitFor(() => expect(rolar).toHaveBeenCalledWith(expect.objectContaining({ top: 0 })))

    await tela.get('a[href="/login"]').trigger('click')
    await vi.waitFor(() => expect(router.currentRoute.value.name).toBe('userLogin'))
  } finally {
    tela.unmount()
    rolar.mockRestore()
  }
})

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
