import axios from 'axios'
import { useAuthStore } from '@/store/authStore'
import { toast } from 'sonner'

export const API_BASE = import.meta.env.VITE_API_BASE_URL

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
})

api.interceptors.request.use(
  (config) => {
    const token = useAuthStore.getState().token
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }

    // ADD THIS — only set JSON content type if not FormData
    if (!(config.data instanceof FormData)) {
      config.headers['Content-Type'] = 'application/json'
    }

    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      const { token, logout } = useAuthStore.getState();
      
      if (token) {
        toast.error('Session expired. Please log in again.');
        logout(); 
        
        window.dispatchEvent(new CustomEvent('auth:unauthorized'));
      }
    }
    return Promise.reject(error);
  }
)