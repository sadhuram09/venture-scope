import { create } from 'zustand'

const useAuthStore = create((set) => ({
  token: localStorage.getItem('vs_token') || null,
  user:  JSON.parse(localStorage.getItem('vs_user') || 'null'),

  setAuth: (token, user) => {
    localStorage.setItem('vs_token', token)
    localStorage.setItem('vs_user', JSON.stringify(user))
    set({ token, user })
  },

  logout: () => {
    localStorage.removeItem('vs_token')
    localStorage.removeItem('vs_user')
    set({ token: null, user: null })
  },

  isAuthenticated: () => !!localStorage.getItem('vs_token'),
}))

export default useAuthStore