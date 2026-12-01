
import axios from 'axios'

export const TOKEN_KEY = 'okgap_token'

// Use the deployed backend URL in production.
// Use /api proxy when running locally.
const backendUrl = import.meta.env.VITE_BACKEND_URL

const api = axios.create({
  baseURL: backendUrl
    ? `${backendUrl.replace(/\/$/, '')}/api`
    : '/api',
})

// Attach JWT token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY)

  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }

  return config
})

// Handle unauthorized responses
api.interceptors.response.use(
  (res) => res,
  (error) => {
    const isLogin = error.config?.url?.includes('/auth/login')

    if (error.response?.status === 401 && !isLogin) {
      localStorage.removeItem(TOKEN_KEY)

      if (!window.location.pathname.startsWith('/login')) {
        window.location.assign('/login')
      }
    }

    return Promise.reject(error)
  },
)

/** Turns any failed request into a sentence a person can act on. */
export function errorMessage(error) {
  if (error?.response?.data?.message) {
    return error.response.data.message
  }

  if (error?.response?.status === 403) {
    return 'You do not have permission to do that.'
  }

  if (error?.request && !error.response) {
    return 'Cannot reach the server. Check that the backend is running.'
  }

  return 'Something went wrong. Please try again.'
}

export default api
