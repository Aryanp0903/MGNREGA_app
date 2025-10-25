import React, { useState, useEffect } from 'react'
import { Routes, Route } from 'react-router-dom'
import { motion } from 'framer-motion'
import Header from './components/Header'
import Home from './pages/Home'
import DistrictDashboard from './pages/DistrictDashboard'
import StateDashboard from './pages/StateDashboard'
import About from './pages/About'
import { LocationProvider } from './contexts/LocationContext'
import { DataProvider } from './contexts/DataContext'

function App() {
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Simulate app initialization
    const timer = setTimeout(() => {
      setIsLoading(false)
    }, 1000)

    return () => clearTimeout(timer)
  }, [])

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center text-white"
        >
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
            className="w-16 h-16 border-4 border-white border-t-transparent rounded-full mx-auto mb-4"
          />
          <h2 className="text-2xl font-bold mb-2">MGNREGA Dashboard</h2>
          <p className="text-primary-100">Loading your district data...</p>
        </motion.div>
      </div>
    )
  }

  return (
    <LocationProvider>
      <DataProvider>
        <div className="min-h-screen bg-gray-50">
          <Header />
          <main className="container mx-auto px-4 py-6">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/district/:districtCode" element={<DistrictDashboard />} />
              <Route path="/state/:stateCode" element={<StateDashboard />} />
              <Route path="/about" element={<About />} />
            </Routes>
          </main>
        </div>
      </DataProvider>
    </LocationProvider>
  )
}

export default App





