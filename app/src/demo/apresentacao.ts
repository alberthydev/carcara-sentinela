import type { AuthUser } from '@/utils/authStorage'

export const modoApresentacao = import.meta.env.MODE === 'apresentacao'
export const sessaoDemo = 'carcara-apresentacao'
export const acessoDemo = { usuario: 'demo', senha: 'demo' }
export const contaDemo: AuthUser = {
  id: 'demo', _id: 'demo', tipo: 'demo', nome: 'Demo', sobrenome: 'Carcará',
  cpf: '00000000000', matricula: 'DEMO-01',
}

export const perfisDemo = [
  { id: 'admin', nome: 'Administrador' },
  { id: 'seguranca', nome: 'Segurança' },
  { id: 'servidor', nome: 'Servidor' },
  { id: 'aluno', nome: 'Aluno' },
  { id: 'visitante', nome: 'Visitante' },
]
