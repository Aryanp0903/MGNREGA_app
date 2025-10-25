import React, { createContext, useContext, useState, useEffect } from 'react'
import toast from 'react-hot-toast'

const LocationContext = createContext()

export const useLocation = () => {
  const context = useContext(LocationContext)
  if (!context) {
    throw new Error('useLocation must be used within a LocationProvider')
  }
  return context
}

export const LocationProvider = ({ children }) => {
  const [userLocation, setUserLocation] = useState(null)
  const [isDetecting, setIsDetecting] = useState(false)
  const [permissionDenied, setPermissionDenied] = useState(false)

  const detectLocation = async () => {
    if (!navigator.geolocation) {
      toast.error('Location services not supported by your browser')
      return null
    }

    setIsDetecting(true)
    setPermissionDenied(false)

    return new Promise((resolve) => {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          try {
            const { latitude, longitude } = position.coords
            
            // Reverse geocoding to get district
            const response = await fetch(
              `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=en`
            )
            
            if (response.ok) {
              const data = await response.json()
              const locationData = {
                latitude,
                longitude,
                district: data.locality || data.principalSubdivision,
                state: data.principalSubdivision,
                country: data.countryName,
                timestamp: Date.now()
              }
              
              setUserLocation(locationData)
              toast.success(`Location detected: ${locationData.district}, ${locationData.state}`)
              resolve(locationData)
            } else {
              throw new Error('Failed to get location details')
            }
          } catch (error) {
            console.error('Location detection error:', error)
            toast.error('Could not determine your district')
            resolve(null)
          } finally {
            setIsDetecting(false)
          }
        },
        (error) => {
          console.error('Geolocation error:', error)
          setIsDetecting(false)
          
          switch (error.code) {
            case error.PERMISSION_DENIED:
              setPermissionDenied(true)
              toast.error('Location permission denied. Please enable location access.')
              break
            case error.POSITION_UNAVAILABLE:
              toast.error('Location information unavailable')
              break
            case error.TIMEOUT:
              toast.error('Location request timed out')
              break
            default:
              toast.error('Unable to detect your location')
          }
          resolve(null)
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 300000 // 5 minutes
        }
      )
    })
  }

  const clearLocation = () => {
    setUserLocation(null)
    setPermissionDenied(false)
  }

  const value = {
    userLocation,
    isDetecting,
    permissionDenied,
    detectLocation,
    clearLocation
  }

  return (
    <LocationContext.Provider value={value}>
      {children}
    </LocationContext.Provider>
  )
}





