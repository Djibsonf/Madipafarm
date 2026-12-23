import axios from 'axios'

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api'

export const mediaUrl = (url) => {
  if (!url) return ''
  if (/^(https?:|data:|blob:)/.test(url)) return url
  const origine = BASE_URL.replace(/\/api\/?$/, '')
  return origine + url
}

export const api = axios.create({
  baseURL: BASE_URL,
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const data = error.response?.data
    const message = data?.detail || data?.message || error.message || 'Une erreur est survenue.'
    return Promise.reject(new Error(message))
  },
)

export const get = (path, config) => api.get(path, config)
export const post = (path, body, config) => api.post(path, body, config)
export const put = (path, body, config) => api.put(path, body, config)
export const patch = (path, body, config) => api.patch(path, body, config)
export const del = (path, config) => api.delete(path, config)
