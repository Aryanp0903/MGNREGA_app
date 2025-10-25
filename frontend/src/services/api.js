import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api'

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor
api.interceptors.request.use(
  (config) => {
    // Add timestamp to prevent caching
    if (config.method === 'get') {
      config.params = {
        ...config.params,
        _t: Date.now()
      }
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Response interceptor
api.interceptors.response.use(
  (response) => {
    return response
  },
  (error) => {
    if (error.response) {
      // Server responded with error status
      const { status, data } = error.response
      
      switch (status) {
        case 404:
          throw new Error(data.message || 'Data not found')
        case 429:
          throw new Error('Too many requests. Please try again later.')
        case 500:
          throw new Error('Server error. Please try again later.')
        default:
          throw new Error(data.message || 'An error occurred')
      }
    } else if (error.request) {
      // Network error
      throw new Error('Network error. Please check your connection.')
    } else {
      // Other error
      throw new Error(error.message || 'An unexpected error occurred')
    }
  }
)

// Health check
export const checkHealth = async () => {
  try {
    const response = await api.get('/health')
    return response.data
  } catch (error) {
    throw new Error('API is not available')
  }
}

// Districts API
export const districtsApi = {
  getAll: (params = {}) => api.get('/districts', { params }),
  search: (query) => api.get(`/districts/search?q=${encodeURIComponent(query)}`),
  getPerformance: (districtCode, year = null) => {
    const params = year ? `?year=${year}` : ''
    return api.get(`/districts/${districtCode}/performance${params}`)
  },
  getComparison: (districtCode, year = null) => {
    const params = year ? `?year=${year}` : ''
    return api.get(`/districts/${districtCode}/compare${params}`)
  }
}

// States API
export const statesApi = {
  getAll: () => api.get('/states'),
  getPerformance: (stateCode, year = null) => {
    const params = year ? `?year=${year}` : ''
    return api.get(`/states/${stateCode}/performance${params}`)
  },
  getTopDistricts: (stateCode, params = {}) => 
    api.get(`/states/${stateCode}/top-districts`, { params })
}

export default api





