import axios from 'axios'
const API_BASE = 'https://venturescope-api.onrender.com'


const client = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' },
})

// Inject JWT token on every request
client.interceptors.request.use((config) => {
  const token = localStorage.getItem('vs_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Handle 401 — redirect to login
client.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('vs_token')
      localStorage.removeItem('vs_user')
      window.location.href = '/auth'
    }
    return Promise.reject(error)
  }
)

export default client