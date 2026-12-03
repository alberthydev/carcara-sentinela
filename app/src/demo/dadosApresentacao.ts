type Veiculo = { placa: string; marca: string; modelo: string; cor: string }
type Usuario = {
  _id: string; nome: string; sobrenome: string; tipo: string; cpf: string; matricula: string; ativo: boolean
}
type Visita = {
  _id: string; dataVisita: string; horaVisita: string; horaEntrada?: string; horaSaida?: string
  ativo: boolean; status: string; veiculo: Veiculo
}
export type Registro = Veiculo & {
  _id: string; usuarioId?: string; nome: string; tipo: string; carro: string; data: string;
  horaEntrada: string; horaSaida: string | null; dataSaida?: string; isManual: boolean; saidaManual?: boolean
}
type Turno = { _id: string; nome: string; turno: string; dias: string[]; horaInicio: string; horaFim: string }

export function dataDemo(dias = 0) {
  const data = new Date()
  data.setUTCDate(data.getUTCDate() + dias)
  return data.toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo' })
}

const catalogo = [
  { marca: 'Fiat', modelo: 'Argo', cor: 'Branco' },
  { marca: 'Volkswagen', modelo: 'Polo', cor: 'Prata' },
  { marca: 'Hyundai', modelo: 'HB20', cor: 'Preto' },
  { marca: 'Chevrolet', modelo: 'Onix', cor: 'Vermelho' },
  { marca: 'Renault', modelo: 'Kwid', cor: 'Azul' },
  { marca: 'Toyota', modelo: 'Corolla', cor: 'Cinza' },
]

const nomes = [
  'Marina Monteiro', 'Caio Ribeiro', 'Lívia Campos', 'Pedro Nogueira', 'Sofia Martins',
  'André Vieira', 'Elisa Duarte', 'Tiago Lopes', 'Rafaela Mendes', 'Bruno Leal',
  'Marta Silveira', 'Lucas Almeida', 'Clara Batista', 'Daniel Moura', 'Isabela Barros',
  'João Freitas', 'Camila Reis', 'Luana Pinto',
]

function veiculo(indice: number): Veiculo {
  return { ...catalogo[indice % catalogo.length]!, placa: `DMO${indice % 10}A${String(indice).padStart(2, '0')}` }
}

export function criarDadosDemo() {
  const tipos = ['servidor', 'aluno', 'visitante', 'seguranca', 'admin']
  const usuarios: Usuario[] = nomes.map((nomeCompleto, indice) => {
    const [nome, sobrenome] = nomeCompleto.split(' ') as [string, string]
    return {
      _id: `usuario-${indice}`, nome, sobrenome, tipo: tipos[indice % tipos.length]!,
      cpf: String(indice + 1).padStart(11, '0'), matricula: `FIC-${301 + indice}`, ativo: indice !== 16,
    }
  })
  const veiculos = Array.from({ length: 4 }, (_, indice) => ({ ...veiculo(indice + 1), usuarioId: 'demo' }))
  const visitas: Visita[] = Array.from({ length: 9 }, (_, indice) => ({
    _id: `visita-${indice}`, dataVisita: dataDemo(indice < 4 ? indice + 1 : 3 - indice),
    horaVisita: indice % 2 ? '14:30' : '09:00', ativo: true, status: indice < 4 ? 'agendada' : 'realizada',
    ...(indice >= 4 && { horaEntrada: '09:03', horaSaida: '11:28' }),
    veiculo: veiculo(80 + indice),
  }))
  const registros: Registro[] = Array.from({ length: 54 }, (_, indice) => {
    const dono = usuarios[indice % usuarios.length]!
    const daConta = indice % 4 === 0
    const carro = veiculo(daConta ? 1 + (Math.floor(indice / 4) % 4) : indice + 10)
    const emAberto = indice < 24 && (!daConta || indice < 16)
    const data = dataDemo(-Math.floor(indice / 24))
    return {
      ...carro, _id: `acesso-${indice}`, usuarioId: daConta ? 'demo' : dono._id,
      nome: daConta ? 'Demo Carcará' : `${dono.nome} ${dono.sobrenome}`,
      tipo: daConta ? 'aluno' : dono.tipo, carro: `${carro.marca} ${carro.modelo} · ${carro.placa}`, data,
      horaEntrada: `${String(11 - Math.floor(indice / 12)).padStart(2, '0')}:${String(55 - (indice % 12) * 5).padStart(2, '0')}`,
      horaSaida: emAberto ? null : '16:45', dataSaida: emAberto ? undefined : data,
      isManual: indice % 5 === 0, ...(emAberto ? {} : { saidaManual: indice % 4 === 0 }),
    }
  })
  const dias = ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta']
  const escala: Turno[] = [
    { _id: 'turno-1', nome: 'Pedro Nogueira', turno: 'Manhã', dias, horaInicio: '06:00', horaFim: '12:00' },
    { _id: 'turno-2', nome: 'Rafaela Mendes', turno: 'Tarde', dias, horaInicio: '12:00', horaFim: '18:00' },
    { _id: 'turno-3', nome: 'Daniel Moura', turno: 'Noite', dias, horaInicio: '18:00', horaFim: '23:00' },
    { _id: 'turno-4', nome: 'Clara Batista', turno: 'Plantão', dias: ['Sábado', 'Domingo'], horaInicio: '08:00', horaFim: '16:00' },
  ]
  return { configuracao: { totalVagas: 48, camada: 1 }, registros, veiculos, visitas, usuarios, escala }
}
