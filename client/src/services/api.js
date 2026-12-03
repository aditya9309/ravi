import axios from 'axios'

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://127.0.0.1:5000/api/v1',
  withCredentials: true,
  timeout: 15_000,
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('nathkrupa_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})
