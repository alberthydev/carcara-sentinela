import { fetchApi } from './api'

const workerUrl = import.meta.env.VITE_VISION_WORKER_URL || 'http://localhost:8000'

export const fetchVision = (path: string, options?: RequestInit) => {
  const url = new URL(`${workerUrl}${path}`, window.location.origin)
  return url.origin === window.location.origin
    ? fetchApi(url.href, options)
    : fetch(url.href, options)
}

export const lprSimulationEnabled = import.meta.env.VITE_LPR_SIMULATION !== 'false'
