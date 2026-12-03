import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import PortariaDemo from './PortariaDemo.vue'

function abrirDemo() {
  const tela = mount(PortariaDemo)
  return {
    tela,
    linhas: () => tela.findAll('tbody tr'),
    resultado: () => tela.get('[role="status"]').text(),
    clicar: (texto: string) => {
      const botao = tela.findAll('button').find(item => item.text().includes(texto))
      if (!botao) throw new Error(`Botão ausente: ${texto}`)
      return botao.trigger('click')
    },
  }
}

describe('demonstração da portaria', () => {
  it('registra acessos válidos e ignora reenvios e placas sem veículo', async () => {
    const { tela, linhas, resultado, clicar } = abrirDemo()

    await clicar('Placa reconhecida')
    expect(resultado()).toContain('Entrada registrada')
    expect(linhas()).toHaveLength(1)

    await clicar('Reenviar último evento')
    expect(resultado()).toContain('Evento duplicado ignorado')
    await clicar('Placa reconhecida')
    expect(resultado()).toContain('Veículo já está no pátio')
    await clicar('Placa sem veículo')
    expect(resultado()).toContain('Detecção descartada')
    expect(linhas()).toHaveLength(1)

    await clicar('Visita agendada')
    expect(linhas()[0]?.text()).toContain('ABC1D23')
    expect(linhas()).toHaveLength(2)
    expect(tela.get('[aria-label="Veículos no pátio"] strong').text()).toBe('2')

    await clicar('Reiniciar demo')
    expect(linhas()).toHaveLength(0)
    expect(resultado()).toContain('Aguardando simulação')
    tela.unmount()
  })

  it('exige confirmação e ajusta a ocupação ao registrar a saída', async () => {
    const { tela, linhas, resultado, clicar } = abrirDemo()

    await clicar('Leitura inconclusiva')
    expect(linhas()).toHaveLength(0)
    await tela.get('input').setValue('INVALIDA')
    await tela.get('form').trigger('submit')
    expect(tela.get('[role="alert"]').text()).toContain('ABC1234')
    expect(linhas()).toHaveLength(0)
    await clicar('Descartar')
    expect(resultado()).toContain('Revisão descartada')
    expect(linhas()).toHaveLength(0)

    await clicar('Leitura inconclusiva')
    await tela.get('input').setValue('abc-1234')
    await tela.get('form').trigger('submit')
    expect(linhas()[0]?.text()).toContain('ABC1234')
    expect(tela.get('[aria-label="Veículos no pátio"] strong').text()).toBe('1')

    await clicar('Leitura inconclusiva')
    expect(tela.get('button[type="submit"]').text()).toBe('Confirmar saída')
    await tela.get('form').trigger('submit')
    expect(linhas()[0]?.text()).toContain('Saída')
    expect(linhas()).toHaveLength(2)
    expect(tela.get('[aria-label="Veículos no pátio"] strong').text()).toBe('0')
    tela.unmount()
  })

  it('conduz a apresentação do primeiro acesso até os próximos passos do piloto', async () => {
    const { tela, linhas, resultado, clicar } = abrirDemo()
    await clicar('Iniciar apresentação')
    expect(resultado()).toContain('Entrada registrada')
    expect(linhas()).toHaveLength(1)

    await clicar('Avançar')
    expect(resultado()).toContain('Evento duplicado ignorado')
    expect(linhas()).toHaveLength(1)

    await clicar('Avançar')
    expect(tela.get('.roteiro .primaria').attributes()).toHaveProperty('disabled')
    await tela.get('form').trigger('submit')
    expect(resultado()).toContain('Saída registrada')

    await clicar('Avançar')
    expect(resultado()).toContain('Detecção descartada')
    expect(linhas()).toHaveLength(2)

    await clicar('Avançar')
    expect(linhas()).toHaveLength(3)
    await clicar('Ver próximos passos')
    expect(tela.find('.roteiro').exists()).toBe(false)
    expect(tela.get('#titulo-piloto').text()).toContain('O que um piloto precisa validar')
    tela.unmount()
  })
})
