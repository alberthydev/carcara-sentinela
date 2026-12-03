import { criarDadosDemo, dataDemo, type Registro } from './dadosApresentacao'
import { contaDemo } from './apresentacao'

const dados = criarDadosDemo()
const perfilDemo = { ...contaDemo }
let sequencia = 0

type Entrada = Partial<Record<'placa' | 'marca' | 'modelo' | 'cor' | 'nome' | 'sobrenome' | 'tipo' |
  'cpf' | 'matricula' | 'turno' | 'horaInicio' | 'horaFim' | 'dataVisita' | 'horaVisita' |
  'placa_recomendada' | 'nomeMotorista' | 'tipoMotorista' | 'usuarioId' | 'camada' | 'totalVagas', string>> & {
  ativo?: boolean; dias?: string[]; veiculo?: Entrada; confirmacao_visao?: { direcao?: string }
}
export type Leitura = {
  placa: string; timestamp: string; status: 'conhecido' | 'desconhecido' | 'revisao'
  isSaida?: boolean; registrado?: boolean; marca?: string; modelo?: string; cor?: string
  motorista?: { nome: string; tipo: string }
}

const resposta = (dados: unknown, status = 200) => Response.json(dados, { status })
const erro = (mensagem: string, status = 400) => resposta({ erro: mensagem }, status)
const ausente = () => erro('Registro não encontrado na demonstração.', 404)
const novoId = () => `novo-${++sequencia}`
const normalizar = (placa = '') => placa.toUpperCase().replace(/[^A-Z0-9]/g, '')

function veiculoDe(entrada: Entrada) {
  return { placa: normalizar(entrada.placa), marca: entrada.marca || '', modelo: entrada.modelo || '', cor: entrada.cor || '' }
}

function identificarUsuario(id?: string) {
  if (id === 'demo') return { nome: `${perfilDemo.nome} ${perfilDemo.sobrenome}`, tipo: 'aluno' }
  const usuario = dados.usuarios.find((item) => item._id === id && item.ativo)
  if (usuario) return { nome: `${usuario.nome} ${usuario.sobrenome}`, tipo: usuario.tipo }
}

function atualizar<T extends { _id: string }>(lista: T[], id: string, alteracoes: Partial<T>) {
  const item = lista.find((registro) => registro._id === id)
  if (!item) return ausente()
  Object.assign(item, alteracoes)
  return resposta(item)
}

function remover<T extends { _id: string }>(lista: T[], id: string) {
  const indice = lista.findIndex((registro) => registro._id === id)
  if (indice < 0) return ausente()
  lista.splice(indice, 1)
  return resposta({ ok: true })
}

function historico(url: URL) {
  if (url.searchParams.has('relatorio')) return resposta(dados.registros)
  const pagina = Number(url.searchParams.get('pagina'))
  if (!pagina) return resposta(dados.registros.slice(0, 50))
  const placa = normalizar(url.searchParams.get('placa') || '')
  const sentido = url.searchParams.get('sentido')
  const registros = dados.registros.filter((item) =>
    item.placa.includes(placa) && (sentido !== 'saida' || item.horaSaida),
  )
  return resposta({ registros: registros.slice((pagina - 1) * 20, pagina * 20), proxima: registros.length > pagina * 20 })
}

function registrarPassagem(entrada: Entrada, manual: boolean, direcaoPedida?: string) {
  const veiculo = veiculoDe(entrada)
  if (!veiculo.placa) return erro('Informe a placa.')
  const aberto = dados.registros.find((item) => item.placa === veiculo.placa && !item.horaSaida)
  const direcao = direcaoPedida || (aberto ? 'saida' : 'entrada')
  const hora = new Date().toLocaleTimeString('pt-BR', {
    timeZone: 'America/Sao_Paulo', hour: '2-digit', minute: '2-digit',
  })
  if (direcao === 'saida') {
    if (!aberto) return erro('Essa placa não tem uma entrada em aberto.')
    aberto.horaSaida = hora
    aberto.dataSaida = dataDemo()
    aberto.saidaManual = manual
    dados.registros.splice(dados.registros.indexOf(aberto), 1)
    dados.registros.unshift(aberto)
  } else {
    if (aberto) return erro('Essa placa já tem uma entrada em aberto.')
    const cadastrado = dados.veiculos.find((item) => item.placa === veiculo.placa)
    const usuario = identificarUsuario(cadastrado?.usuarioId)
    const carro = cadastrado || veiculo
    const registro: Registro = {
      ...carro, _id: novoId(), usuarioId: usuario ? cadastrado?.usuarioId : undefined,
      nome: usuario?.nome || 'Desconhecido',
      tipo: usuario?.tipo || entrada.tipoMotorista || 'visitante',
      carro: `${carro.modelo || 'Veículo'} · ${veiculo.placa}`,
      isManual: manual, data: dataDemo(), horaEntrada: hora, horaSaida: null,
    }
    dados.registros.unshift(registro)
  }
  return resposta({ direcao, hora })
}

function simularLeitura(entrada: Entrada) {
  const carro = veiculoDe(entrada)
  const cadastrado = dados.veiculos.find((item) => item.placa === carro.placa)
  const motorista = identificarUsuario(cadastrado?.usuarioId)
  const registroAberto = dados.registros.some((item) => item.placa === carro.placa && !item.horaSaida)
  const conhecido = Boolean(motorista || registroAberto)
  if (conhecido) registrarPassagem(entrada, false)
  const leitura: Leitura = {
    ...(cadastrado || carro), timestamp: new Date().toISOString(),
    status: conhecido ? 'conhecido' : 'desconhecido', isSaida: registroAberto, registrado: conhecido,
    motorista,
  }
  return resposta(leitura)
}

export function fetchApiApresentacao(caminho: string, opcoes: RequestInit = {}) {
  const url = new URL(caminho, window.location.origin)
  const [, prefixo, recurso, id, acao, identificador] = url.pathname.split('/')
  if (url.origin !== window.location.origin || prefixo !== 'api' || recurso !== 'users') return ausente()
  const rota = id || ''
  const sub = acao || ''
  const item = decodeURIComponent(identificador || '')
  const metodo = opcoes.method || 'GET'
  const entrada: Entrada = typeof opcoes.body === 'string' ? JSON.parse(opcoes.body) : {}

  if (rota === 'configuracao') {
    if (metodo === 'PUT' && sub === 'camada') {
      const camada = Number(entrada.camada)
      if (camada !== 1 && camada !== 2) return erro('Selecione a camada 1 ou 2.')
      dados.configuracao.camada = camada
    } else if (metodo === 'PUT') {
      const vagas = Number(entrada.totalVagas)
      if (!Number.isSafeInteger(vagas) || vagas < 1) return erro('Informe um número de vagas válido.')
      dados.configuracao.totalVagas = vagas
    }
    return resposta(dados.configuracao)
  }

  if (rota === 'admin') {
    if (sub === 'acessos') return historico(url)
    if (sub === 'vagas-ocupadas') {
      const hoje = dataDemo()
      const acessos = dados.registros.filter((registro) => registro.data === hoje)
      return resposta({
        ocupadas: dados.registros.filter((registro) => !registro.horaSaida).length,
        acessosManual: acessos.filter((registro) => registro.isManual).length,
        acessosAuto: acessos.filter((registro) => !registro.isManual).length,
      })
    }
    if (sub === 'acesso-manual') {
      return registrarPassagem(entrada, true, entrada.confirmacao_visao?.direcao)
    }
    if (sub === 'cadastro-rapido') {
      const veiculo = veiculoDe(entrada)
      const usuario = dados.usuarios.find((item) => item._id === entrada.usuarioId && item.ativo)
      if (!usuario) return erro('Selecione um usuário ativo para vincular o veículo.')
      if (!veiculo.placa || dados.veiculos.some((carro) => carro.placa === veiculo.placa)) {
        return erro('Informe uma placa que ainda não esteja atribuída.')
      }
      if (dados.registros.some((registro) => registro.placa === veiculo.placa && !registro.horaSaida)) {
        return erro('Essa placa já tem uma entrada em aberto.')
      }
      dados.veiculos.unshift({ ...veiculo, usuarioId: usuario._id })
      registrarPassagem(entrada, true, 'entrada')
      return resposta({ ok: true }, 201)
    }
    if (sub === 'usuarios') {
      if (metodo === 'DELETE') return remover(dados.usuarios, item)
      if (metodo === 'PUT') {
        const { nome, sobrenome, ativo } = entrada
        return atualizar(dados.usuarios, item, {
          ...(nome !== undefined && { nome }), ...(sobrenome !== undefined && { sobrenome }),
          ...(ativo !== undefined && { ativo }),
        })
      }
      return resposta(dados.usuarios)
    }
  }

  if (rota === 'cadastro' && metodo === 'POST') {
    const { cpf = '', nome = '', sobrenome = '', tipo = '', matricula = '' } = entrada
    const cpfLimpo = cpf.replace(/\D/g, '')
    if (!nome.trim() || !tipo || cpfLimpo.length !== 11) return erro('Preencha o nome, o perfil e os 11 dígitos do CPF.')
    if (dados.usuarios.some((usuario) => usuario.cpf === cpfLimpo)) return erro('Já existe um usuário com esse CPF.')
    dados.usuarios.unshift({ _id: novoId(), nome, sobrenome, cpf: cpfLimpo, tipo, matricula, ativo: true })
    return resposta({ ok: true }, 201)
  }

  if (rota === 'escala') {
    if (sub === 'ativa') return resposta(dados.escala[0] || null)
    if (metodo === 'GET') return resposta(dados.escala)
    if (metodo === 'DELETE') return remover(dados.escala, sub)
    const { nome = '', turno = '', dias = [], horaInicio = '', horaFim = '' } = entrada
    if (!nome || !turno || !dias.length || !horaInicio || !horaFim) return erro('Preencha o turno e os horários.')
    const alteracoes = { nome, turno, dias, horaInicio, horaFim }
    if (metodo === 'PUT') return atualizar(dados.escala, sub, alteracoes)
    dados.escala.unshift({ ...alteracoes, _id: novoId() })
    return resposta({ ok: true }, 201)
  }

  if (rota === 'placas-simulacao') {
    return resposta(dados.veiculos.filter((carro) => identificarUsuario(carro.usuarioId)).map((carro) => carro.placa))
  }
  if (rota === 'evento' && metodo === 'POST') return simularLeitura(entrada)
  if (rota === 'visao' && sub === 'evento') {
    const placa = normalizar(entrada.placa_recomendada)
    return resposta({ status: 'revisao', placa_recomendada: placa || null })
  }

  if (rota === 'visitas') {
    if (item === 'inativar') return atualizar(dados.visitas, sub, { ativo: false, status: 'cancelada' })
    if (metodo === 'PUT' && entrada.veiculo) {
      return atualizar(dados.visitas, sub, {
        dataVisita: entrada.dataVisita || '', horaVisita: entrada.horaVisita || '', veiculo: veiculoDe(entrada.veiculo),
      })
    }
  }

  if (rota === 'demo') {
    if (sub === 'perfil') {
      if (metodo === 'PUT') {
        const { nome, sobrenome, matricula } = entrada
        Object.assign(perfilDemo, { nome, sobrenome, matricula })
      }
      return resposta({ usuario: perfilDemo })
    }
    if (sub === 'acessos') return resposta(dados.registros.filter((registro) => registro.usuarioId === 'demo'))
    if (sub === 'visitas') {
      if (metodo === 'GET') return resposta(dados.visitas)
      if (!entrada.dataVisita || !entrada.horaVisita || !entrada.placa) return erro('Preencha a data, o horário e a placa da visita.')
      dados.visitas.unshift({
        _id: novoId(), veiculo: veiculoDe(entrada), dataVisita: entrada.dataVisita,
        horaVisita: entrada.horaVisita, ativo: true, status: 'agendada',
      })
      return resposta({ ok: true }, 201)
    }
    if (sub === 'veiculos') {
      if (metodo === 'GET') return resposta(dados.veiculos.filter((carro) => carro.usuarioId === 'demo'))
      const posicao = dados.veiculos.findIndex((carro) => carro.usuarioId === 'demo' && carro.placa === normalizar(item))
      if (metodo === 'DELETE') {
        if (posicao < 0) return ausente()
        dados.veiculos.splice(posicao, 1)
        return resposta({ ok: true })
      }
      const veiculo = { ...veiculoDe(entrada), usuarioId: 'demo' }
      if (!veiculo.placa || dados.veiculos.some((carro, indice) => carro.placa === veiculo.placa && indice !== posicao)) {
        return erro('Informe uma placa que ainda não esteja cadastrada.')
      }
      if (metodo === 'PUT') {
        if (posicao < 0) return ausente()
        dados.veiculos[posicao] = veiculo
      } else dados.veiculos.unshift(veiculo)
      return resposta(veiculo, metodo === 'PUT' ? 200 : 201)
    }
  }
  return ausente()
}
