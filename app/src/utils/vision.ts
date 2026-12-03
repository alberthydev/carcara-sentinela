import { fetchApi } from './api'
import { modoApresentacao } from '@/demo/apresentacao'

const workerUrl = import.meta.env.VITE_VISION_WORKER_URL || 'http://localhost:8000'

export const fetchVision = (path: string, options?: RequestInit) => {
  if (modoApresentacao) {
    return Promise.resolve(path === '/health'
      ? Response.json({ simulacao: true })
      : Response.json({ erro: 'Escolha um exemplo de leitura na demonstração.' }, { status: 404 }))
  }
  const url = new URL(`${workerUrl}${path}`, window.location.origin)
  return url.origin === window.location.origin
    ? fetchApi(url.href, options)
    : fetch(url.href, options)
}

export const lprSimulationEnabled = modoApresentacao || import.meta.env.VITE_LPR_SIMULATION !== 'false'
