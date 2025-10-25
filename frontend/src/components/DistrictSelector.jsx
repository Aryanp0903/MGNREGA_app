import React, { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, MapPin, X, ChevronDown } from 'lucide-react'
import { useData } from '../contexts/DataContext'
import { useLocation } from '../contexts/LocationContext'
import toast from 'react-hot-toast'

const DistrictSelector = ({ onDistrictSelect, selectedDistrict = null }) => {
  const [isOpen, setIsOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState([])
  const [isSearching, setIsSearching] = useState(false)
  const [states, setStates] = useState([])
  const [selectedState, setSelectedState] = useState('')
  
  const { searchDistricts, fetchStates, loading } = useData()
  const { userLocation, detectLocation, isDetecting } = useLocation()
  const searchTimeoutRef = useRef(null)
  const dropdownRef = useRef(null)

  useEffect(() => {
    fetchStates().then(setStates)
  }, [fetchStates])

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleSearch = async (query) => {
    if (query.length < 2) {
      setSearchResults([])
      return
    }

    setIsSearching(true)
    try {
      const results = await searchDistricts(query)
      setSearchResults(results)
    } catch (error) {
      toast.error('Search failed')
    } finally {
      setIsSearching(false)
    }
  }

  const handleSearchChange = (e) => {
    const query = e.target.value
    setSearchQuery(query)

    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current)
    }

    if (query.length >= 2) {
      searchTimeoutRef.current = setTimeout(() => {
        handleSearch(query)
      }, 300)
    } else {
      setSearchResults([])
    }
  }

  const handleDistrictSelect = (district) => {
    onDistrictSelect(district)
    setIsOpen(false)
    setSearchQuery('')
    setSearchResults([])
    toast.success(`Selected: ${district.districtName}, ${district.stateName}`)
  }

  const handleLocationDetect = async () => {
    const location = await detectLocation()
    if (location) {
      // Try to find matching district
      const results = await searchDistricts(location.district)
      if (results.length > 0) {
        handleDistrictSelect(results[0])
      } else {
        toast.error('Could not find your district in our database')
      }
    }
  }

  const filteredStates = states.filter(state => 
    state.stateName.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Trigger Button */}
      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        onClick={() => setIsOpen(!isOpen)}
        className="w-full bg-white border-2 border-gray-300 rounded-xl p-4 text-left hover:border-primary-500 focus:border-primary-500 focus:ring-2 focus:ring-primary-200 transition-all duration-200"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <MapPin className="w-6 h-6 text-primary-600" />
            <div>
              {selectedDistrict ? (
                <div>
                  <div className="font-semibold text-gray-900">
                    {selectedDistrict.districtName}
                  </div>
                  <div className="text-sm text-gray-600">
                    {selectedDistrict.stateName}
                  </div>
                </div>
              ) : (
                <div>
                  <div className="font-semibold text-gray-900">
                    Select Your District
                  </div>
                  <div className="text-sm text-gray-600 hindi-text">
                    अपना जिला चुनें
                  </div>
                </div>
              )}
            </div>
          </div>
          <ChevronDown className={`w-5 h-5 text-gray-400 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
        </div>
      </motion.button>

      {/* Dropdown */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="absolute top-full left-0 right-0 mt-2 bg-white border border-gray-200 rounded-xl shadow-lg z-50 max-h-96 overflow-hidden"
          >
            {/* Search Input */}
            <div className="p-4 border-b border-gray-200">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search district or state..."
                  value={searchQuery}
                  onChange={handleSearchChange}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                />
                {searchQuery && (
                  <button
                    onClick={() => {
                      setSearchQuery('')
                      setSearchResults([])
                    }}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    <X className="w-5 h-5" />
                  </button>
                )}
              </div>
            </div>

            {/* Location Detection Button */}
            <div className="p-4 border-b border-gray-200">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleLocationDetect}
                disabled={isDetecting}
                className="w-full flex items-center justify-center space-x-2 px-4 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
              >
                <MapPin className="w-5 h-5" />
                <span className="font-medium">
                  {isDetecting ? 'Detecting...' : 'Find My District'}
                </span>
              </motion.button>
              <p className="text-xs text-gray-500 text-center mt-2 hindi-text">
                अपना स्थान स्वचालित रूप से पता करें
              </p>
            </div>

            {/* Results */}
            <div className="max-h-64 overflow-y-auto">
              {isSearching && (
                <div className="p-4 text-center text-gray-500">
                  <div className="animate-spin w-6 h-6 border-2 border-primary-600 border-t-transparent rounded-full mx-auto mb-2"></div>
                  Searching...
                </div>
              )}

              {searchResults.length > 0 && (
                <div className="p-2">
                  <div className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2 px-2">
                    Districts
                  </div>
                  {searchResults.map((district) => (
                    <motion.button
                      key={`${district.districtCode}-${district.stateCode}`}
                      whileHover={{ backgroundColor: '#f3f4f6' }}
                      onClick={() => handleDistrictSelect(district)}
                      className="w-full text-left p-3 rounded-lg hover:bg-gray-50 transition-colors duration-200"
                    >
                      <div className="font-medium text-gray-900">
                        {district.districtName}
                      </div>
                      <div className="text-sm text-gray-600">
                        {district.stateName}
                      </div>
                    </motion.button>
                  ))}
                </div>
              )}

              {searchQuery.length >= 2 && !isSearching && searchResults.length === 0 && (
                <div className="p-4 text-center text-gray-500">
                  <div className="text-sm">No districts found</div>
                  <div className="text-xs hindi-text">कोई जिला नहीं मिला</div>
                </div>
              )}

              {searchQuery.length < 2 && (
                <div className="p-4 text-center text-gray-500">
                  <div className="text-sm">Start typing to search districts</div>
                  <div className="text-xs hindi-text">जिले खोजने के लिए टाइप करें</div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default DistrictSelector





