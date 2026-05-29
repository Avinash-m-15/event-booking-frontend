import { create } from 'zustand'
import { jwtDecode } from 'jwt-decode'
import { api } from '@/api/axiosInstance'
import type { User, JwtPayload } from '@/types'
import { getCurrentUser } from '@/api/authApi'

interface AuthState {
  token: string | null
  user: User | null
  role: string | null
  isInitializing: boolean
  login: (token: string, user: User) => void
  logout: () => void
  setUser: (user: User) => void
  setInitializing: (val: boolean) => void
}

export const useAuthStore = create<AuthState>((set) => ({
  token: null,
  user: null,
  role: null,
  isInitializing: true,

  login: (token, user) => {
    const decoded = jwtDecode<JwtPayload>(token)
    localStorage.setItem('token', token)
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`
    set({ token, user, role: decoded.role })
  },

  logout: () => {
    localStorage.removeItem('token')
    delete api.defaults.headers.common['Authorization']
    set({ token: null, user: null, role: null })
  },
  setUser: (user) => set({ user }),
  setInitializing: (val) => set({ isInitializing: val })
}))

const savedToken = localStorage.getItem('token')
if (savedToken) {
  const decoded = jwtDecode<JwtPayload>(savedToken)

  if (decoded.exp * 1000 < Date.now()) {
    localStorage.removeItem('token')
    useAuthStore.getState().setInitializing(false)
  } else {
    api.defaults.headers.common['Authorization'] = `Bearer ${savedToken}`
    useAuthStore.setState({ token: savedToken, role: decoded.role })

      getCurrentUser()
        .then(user => {
            useAuthStore.setState({ user, isInitializing: false })
        })
        .catch(() => {
            useAuthStore.getState().logout()
            useAuthStore.getState().setInitializing(false)
        })
  }
} else {
  useAuthStore.getState().setInitializing(false)
}