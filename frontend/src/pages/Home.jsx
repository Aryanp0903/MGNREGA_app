import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { MapPin, TrendingUp, Users, Calendar, Clock, UserCheck, ArrowRight, Globe } from 'lucide-react'
import DistrictSelector from '../components/DistrictSelector'
import MetricCard, { 
  HouseholdsWorkedCard, 
  PersonDaysCard, 
  AvgDaysCard, 
  WomenParticipationCard 
} from '../components/MetricCard'
import { useData } from '../contexts/DataContext'
import { useLocation } from '../contexts/LocationContext'
import toast from 'react-hot-toast'

const Home = () => {
  const [selectedDistrict, setSelectedDistrict] = useState(null)
  const [districtData, setDistrictData] = useState(null)
  const [isLoading, setIsLoading] = useState(false)
  
  const { fetchDistrictPerformance } = useData()
  const { userLocation, detectLocation } = useLocation()
  const navigate = useNavigate()

  useEffect(() => {
    // Try to detect user location on page load
    if (!userLocation) {
      detectLocation()
    }
  }, [userLocation, detectLocation])

  const handleDistrictSelect = async (district) => {
    setSelectedDistrict(district)
    setIsLoading(true)
    
    try {
      const data = await fetchDistrictPerformance(district.districtCode)
      setDistrictData(data)
    } catch (error) {
      toast.error('Failed to load district data')
    } finally {
      setIsLoading(false)
    }
  }

  const handleViewDetails = () => {
    if (selectedDistrict) {
      navigate(`/district/${selectedDistrict.districtCode}`)
    }
  }

  const features = [
    {
      icon: MapPin,
      title: "District Performance",
      hindi: "जिला प्रदर्शन",
      description: "See how your district is performing in MGNREGA"
    },
    {
      icon: TrendingUp,
      title: "Historical Trends",
      hindi: "ऐतिहासिक रुझान",
      description: "Compare performance over time"
    },
    {
      icon: Users,
      title: "Employment Data",
      hindi: "रोजगार डेटा",
      description: "View employment statistics and participation"
    },
    {
      icon: Globe,
      title: "State Comparison",
      hindi: "राज्य तुलना",
      description: "Compare with other districts in your state"
    }
  ]

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <motion.section 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="bg-gradient-to-br from-primary-500 to-primary-700 text-white py-16"
      >
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <motion.h1 
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="text-4xl md:text-6xl font-bold mb-6"
            >
              MGNREGA Dashboard
            </motion.h1>
            <motion.p 
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="text-xl md:text-2xl mb-8 text-primary-100"
            >
              हमारी आवाज़, हमारे अधिकार
            </motion.p>
            <motion.p 
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.6 }}
              className="text-lg mb-12 text-primary-200 max-w-2xl mx-auto"
            >
              Check your district's MGNREGA performance. See employment data, 
              trends, and compare with other districts in your state.
            </motion.p>

            {/* District Selector */}
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.8 }}
              className="max-w-2xl mx-auto"
            >
              <DistrictSelector 
                onDistrictSelect={handleDistrictSelect}
                selectedDistrict={selectedDistrict}
              />
            </motion.div>
          </div>
        </div>
      </motion.section>

      {/* District Performance Preview */}
      {selectedDistrict && districtData && (
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="py-16 bg-gray-50"
        >
          <div className="container mx-auto px-4">
            <div className="max-w-6xl mx-auto">
              <div className="text-center mb-12">
                <h2 className="text-3xl font-bold text-gray-900 mb-4">
                  {selectedDistrict.districtName} Performance
                </h2>
                <p className="text-lg text-gray-600 hindi-text">
                  {selectedDistrict.stateName} में {selectedDistrict.districtName} का प्रदर्शन
                </p>
              </div>

              {isLoading ? (
                <div className="flex justify-center items-center py-12">
                  <div className="animate-spin w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full"></div>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                  <HouseholdsWorkedCard
                    value={districtData.current?.totalHouseholdsWorked || 0}
                    trend={districtData.trends?.householdsWorked}
                    description="Total households that worked under MGNREGA"
                  />
                  <PersonDaysCard
                    value={districtData.current?.totalPersondaysGenerated || 0}
                    trend={districtData.trends?.persondaysGenerated}
                    description="Total person days of employment generated"
                  />
                  <AvgDaysCard
                    value={districtData.current?.avgDaysOfEmploymentPerHH || 0}
                    trend={districtData.trends?.avgDaysEmployment}
                    description="Average days of employment per household"
                  />
                  <WomenParticipationCard
                    value={districtData.current?.womenParticipationPercent || 0}
                    trend={districtData.trends?.womenParticipation}
                    description="Percentage of women participation"
                  />
                </div>
              )}

              <div className="text-center">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleViewDetails}
                  className="btn-primary inline-flex items-center space-x-2"
                >
                  <span>View Detailed Report</span>
                  <ArrowRight className="w-5 h-5" />
                </motion.button>
              </div>
            </div>
          </div>
        </motion.section>
      )}

      {/* Features Section */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">
                Why Use This Dashboard?
              </h2>
              <p className="text-lg text-gray-600 hindi-text">
                आपके जिले के MGNREGA प्रदर्शन को समझने के लिए
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {features.map((feature, index) => {
                const Icon = feature.icon
                return (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    whileHover={{ y: -5 }}
                    className="text-center p-6 rounded-xl hover:shadow-lg transition-shadow duration-200"
                  >
                    <div className="bg-primary-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Icon className="w-8 h-8 text-primary-600" />
                    </div>
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">
                      {feature.title}
                    </h3>
                    <p className="text-sm hindi-text text-gray-600 mb-2">
                      {feature.hindi}
                    </p>
                    <p className="text-gray-600">
                      {feature.description}
                    </p>
                  </motion.div>
                )
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="py-16 bg-primary-600 text-white">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-3xl font-bold mb-4">
              Start Exploring Your District's Performance
            </h2>
            <p className="text-xl text-primary-100 mb-8 hindi-text">
              अपने जिले के प्रदर्शन का पता लगाएं
            </p>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => document.querySelector('[data-district-selector]')?.scrollIntoView({ behavior: 'smooth' })}
              className="bg-white text-primary-600 px-8 py-4 rounded-lg font-semibold text-lg hover:bg-gray-100 transition-colors duration-200"
            >
              Get Started
            </motion.button>
          </div>
        </div>
      </section>
    </div>
  )
}

export default Home





