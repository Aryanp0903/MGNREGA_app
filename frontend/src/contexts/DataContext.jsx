import React, { createContext, useContext, useState, useCallback } from 'react'
import { api } from '../services/api'
import toast from 'react-hot-toast'

const DataContext = createContext()

export const useData = () => {
  const context = useContext(DataContext)
  if (!context) {
    throw new Error('useData must be used within a DataProvider')
  }
  return context
}

export const DataProvider = ({ children }) => {
  const [districts, setDistricts] = useState([])
  const [states, setStates] = useState([])
  const [loading, setLoading] = useState(false)
  const [cache, setCache] = useState(new Map())

  const getCachedData = useCallback((key) => {
    const cached = cache.get(key)
    if (cached && Date.now() - cached.timestamp < 300000) { // 5 minutes
      return cached.data
    }
    return null
  }, [cache])

  const setCachedData = useCallback((key, data) => {
    setCache(prev => new Map(prev.set(key, {
      data,
      timestamp: Date.now()
    })))
  }, [])

  const fetchDistricts = useCallback(async (stateCode = null, search = null) => {
    const cacheKey = `districts_${stateCode}_${search}`
    const cached = getCachedData(cacheKey)
    if (cached) return cached

    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (stateCode) params.append('state', stateCode)
      if (search) params.append('search', search)
      
      const response = await api.get(`/districts?${params.toString()}`)
      const data = response.data.data || []
      
      setDistricts(data)
      setCachedData(cacheKey, data)
      return data
    } catch (error) {
      console.error('Error fetching districts:', error)
      toast.error('Failed to load districts')
      return []
    } finally {
      setLoading(false)
    }
  }, [getCachedData, setCachedData])

  const searchDistricts = useCallback(async (query) => {
    if (!query || query.length < 2) return []
    
    const cacheKey = `search_${query}`
    const cached = getCachedData(cacheKey)
    if (cached) return cached

    try {
      const response = await api.get(`/districts/search?q=${encodeURIComponent(query)}`)
      const data = response.data.data || []
      
      setCachedData(cacheKey, data)
      return data
    } catch (error) {
      console.error('Error searching districts:', error)
      toast.error('Search failed')
      return []
    }
  }, [getCachedData, setCachedData])

  const fetchStates = useCallback(async () => {
    const cached = getCachedData('states')
    if (cached) {
      setStates(cached)
      return cached
    }

    setLoading(true)
    try {
      const response = await api.get('/states')
      const data = response.data.data || []
      
      setStates(data)
      setCachedData('states', data)
      return data
    } catch (error) {
      console.error('Error fetching states:', error)
      toast.error('Failed to load states')
      return []
    } finally {
      setLoading(false)
    }
  }, [getCachedData, setCachedData])

  const fetchDistrictPerformance = useCallback(async (districtCode, year = null) => {
    const cacheKey = `district_${districtCode}_${year}`
    const cached = getCachedData(cacheKey)
    if (cached) return cached

    setLoading(true)
    try {
      const params = year ? `?year=${year}` : ''
      const response = await api.get(`/districts/${districtCode}/performance${params}`)
      const data = response.data.data
      
      setCachedData(cacheKey, data)
      return data
    } catch (error) {
      console.error('Error fetching district performance:', error)
      toast.error('Failed to load district data')
      return null
    } finally {
      setLoading(false)
    }
  }, [getCachedData, setCachedData])

  const fetchStatePerformance = useCallback(async (stateCode, year = null) => {
    const cacheKey = `state_${stateCode}_${year}`
    const cached = getCachedData(cacheKey)
    if (cached) return cached

    setLoading(true)
    try {
      const params = year ? `?year=${year}` : ''
      const response = await api.get(`/states/${stateCode}/performance${params}`)
      const data = response.data.data
      
      setCachedData(cacheKey, data)
      return data
    } catch (error) {
      console.error('Error fetching state performance:', error)
      toast.error('Failed to load state data')
      return null
    } finally {
      setLoading(false)
    }
  }, [getCachedData, setCachedData])

  const fetchDistrictComparison = useCallback(async (districtCode, year = null) => {
    const cacheKey = `compare_${districtCode}_${year}`
    const cached = getCachedData(cacheKey)
    if (cached) return cached

    try {
      const params = year ? `?year=${year}` : ''
      const response = await api.get(`/districts/${districtCode}/compare${params}`)
      const data = response.data.data
      
      setCachedData(cacheKey, data)
      return data
    } catch (error) {
      console.error('Error fetching district comparison:', error)
      toast.error('Failed to load comparison data')
      return null
    }
  }, [getCachedData, setCachedData])

  const clearCache = useCallback(() => {
    setCache(new Map())
    toast.success('Cache cleared')
  }, [])

  const value = {
    districts,
    states,
    loading,
    fetchDistricts,
    searchDistricts,
    fetchStates,
    fetchDistrictPerformance,
    fetchStatePerformance,
    fetchDistrictComparison,
    clearCache
  }

  return (
    <DataContext.Provider value={value}>
      {children}
    </DataContext.Provider>
  )
}





