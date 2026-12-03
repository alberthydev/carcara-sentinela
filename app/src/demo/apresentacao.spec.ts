import { mount } from '@vue/test-utils'
import { afterEach, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import { clearAuth } from '@/utils/authStorage'

afterEach(() => {
  clearAuth()
  vi.restoreAllMocks()
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
  vi.resetModules()
})

it('deixa a conta demo explorar os painéis e alterar um veículo sem usar a rede', async () => {
  clearAuth()
  vi.stubEnv('MODE', 'apresentacao')
  const fetchReal = vi.fn(() => { throw new Error('A demo tentou acessar a rede') })
  vi.stubGlobal('fetch', fetchReal)
  vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
  vi.spyOn(window, 'confirm').mockReturnValue(true)
  const { default: App } = await import('@/App.vue')
  const { default: router } = await import('@/router')
  await router.push('/apresentacao-demo')
  const tela = mount(App, { attachTo: document.body, global: { plugins: [router] } })
  const botao = (texto: string) => {
    const encontrado = tela.findAll('button').find((item) => item.text().includes(texto))
    if (!encontrado) throw new Error(`Botão ausente: ${texto}`)
    return encontrado
  }
  try {
    expect(tela.text()).toContain('Usuário')
    await tela.get('a[href="/login"]').trigger('click')
    await vi.waitFor(() => expect(tela.find('form').exists()).toBe(true))
    await tela.get('form').trigger('submit')
    await vi.waitFor(() => expect(tela.text()).toContain('Marina Monteiro'))
    expect(tela.text()).not.toContain('Ferramentas Dev')
    await router.push('/dashboard/demo-portaria')
    expect(router.currentRoute.value.name).toBe('Interno')
    const selecionar = tela.get('select')
    expect(selecionar.findAll('option').map((item) => item.text())).toEqual([
      'Administrador', 'Segurança', 'Servidor', 'Aluno', 'Visitante',
    ])

    await selecionar.setValue('aluno')
    await vi.waitFor(() => expect(tela.text()).toContain('DMO1A01'))
    await botao('Adicionar Veículo').trigger('click')
    const form = () => tela.get('form')
    await form().get('input[placeholder="ABC1D23"]').setValue('TST1A23')
    await form().get('select:has(option[value="Branco"])').setValue('Branco')
    await form().get('select:has(option[value="Fiat"])').setValue('Fiat')
    await nextTick()
    await form().get('select:has(option[value="Argo"])').setValue('Argo')
    await form().trigger('submit')
    await vi.waitFor(() => expect(tela.text()).toContain('TST1A23'))

    await tela.get('[title="Editar"]').trigger('click')
    await form().get('input[placeholder="ABC1D23"]').setValue('TST1A24')
    await form().trigger('submit')
    await vi.waitFor(() => expect(tela.text()).toContain('TST1A24'))

    await selecionar.setValue('servidor')
    await vi.waitFor(() => expect(tela.text()).toContain('TST1A24'))
    await tela.get('[title="Remover Veículo"]').trigger('click')
    await vi.waitFor(() => expect(tela.text()).not.toContain('TST1A24'))

    await selecionar.setValue('visitante')
    await vi.waitFor(() => expect(tela.text()).toContain('Agendar Visita'))
    await selecionar.setValue('seguranca')
    await botao('Placa desconhecida').trigger('click')
    await vi.waitFor(() => expect(tela.text()).toContain('Placa não cadastrada'))
    await botao('Liberar sem cadastro').trigger('click')
    await vi.waitFor(() => expect(tela.text()).toContain('Entrada registrada'))
    expect(tela.text()).not.toContain('Ferramentas Dev')

    const { fetchApi } = await import('@/utils/api')
    await botao('Ver histórico').trigger('click')
    for (const [modo, id, nome, busca] of [['2', 'usuario-0', 'Marina Monteiro', 'monteiro'], ['1', 'usuario-2', 'Lívia Campos', 'LIVIA']] as const) {
      await tela.get('select:has(option[value="2"])').setValue(modo)
      await vi.waitFor(() => expect((tela.get('select:has(option[value="2"])').element as HTMLSelectElement).disabled).toBe(false))
      await botao('Placa desconhecida').trigger('click')
      await vi.waitFor(() => expect(tela.text()).toContain('Placa não cadastrada'))
      await botao('Atribuir e liberar').trigger('click')
      const placa = (form().get('input[placeholder="ABC1D23"]').element as HTMLInputElement).value
      const usuario = form().get('#usuario-veiculo-portaria')
      await usuario.setValue(busca)
      const opcao = () => form().get(`#sugestao-usuario-${id}`)
      await vi.waitFor(() => expect(opcao().text()).toContain(nome))
      expect(form().get('button[type="submit"]').attributes('disabled')).toBeDefined()
      if (modo === '2') {
        await opcao().trigger('click')
      } else {
        await usuario.trigger('keydown', { key: 'ArrowDown' })
        await usuario.trigger('keydown', { key: 'Enter' })
      }
      await form().trigger('submit')
      await vi.waitFor(() => expect(tela.find('form').exists()).toBe(false))

      const registros = await (await fetchApi('/api/users/admin/acessos')).json()
      expect(registros.find((registro: { placa: string }) => registro.placa === placa)).toMatchObject({
        usuarioId: id, nome, isManual: true, horaSaida: null,
      })
      await tela.get('input[type="search"]').setValue(placa)
      await vi.waitFor(() => expect(tela.get('table').text()).toContain(nome))
      await botao('Placa cadastrada').trigger('click')
      await vi.waitFor(() => expect(tela.get('section[aria-labelledby="atendimento-titulo"]').text()).toContain(nome))
    }

    await botao('Placa desconhecida').trigger('click')
    await vi.waitFor(() => expect(tela.text()).toContain('Placa não cadastrada'))
    await botao('Liberar sem cadastro').trigger('click')
    await vi.waitFor(() => expect(tela.text()).toContain('Entrada registrada'))
    const registros = await (await fetchApi('/api/users/admin/acessos')).json()
    expect(registros[0]).toMatchObject({ nome: 'Desconhecido', isManual: true })
    await tela.get('input[type="search"]').setValue(registros[0].placa)
    await vi.waitFor(() => expect(tela.get('table').text()).toContain('Desconhecido'))
    const cadastradas = await (await fetchApi('/api/users/placas-simulacao')).json()
    expect(cadastradas).not.toContain(registros[0].placa)
    expect(fetchReal).not.toHaveBeenCalled()
  } finally {
    tela.unmount()
  }
})

it('restaura os dados iniciais quando a página recarrega o módulo em memória', async () => {
  const { fetchApiApresentacao } = await import('./apiApresentacao')
  const url = '/api/users/admin/usuarios'
  const usuarios = await fetchApiApresentacao(url).json()
  const id = usuarios[0]._id
  await fetchApiApresentacao(`${url}/${id}`, { method: 'DELETE' }).json()
  expect(await fetchApiApresentacao(url).json()).toHaveLength(usuarios.length - 1)
  expect(localStorage.length).toBe(0)
  expect(sessionStorage.length).toBe(0)

  vi.resetModules()
  const apiRecarregada = await import('./apiApresentacao')
  expect(await apiRecarregada.fetchApiApresentacao(url).json()).toEqual(usuarios)
})
