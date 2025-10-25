import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft, TrendingUp, TrendingDown, Users, Calendar, Clock, UserCheck, MapPin, BarChart3, Award } from 'lucide-react'
import MetricCard, { 
  HouseholdsWorkedCard, 
  PersonDaysCard, 
  AvgDaysCard, 
  WomenParticipationCard 
} from '../components/MetricCard'
import PerformanceChart, { 
  HouseholdsChart, 
  PersonDaysChart, 
  AvgDaysChart, 
  WomenParticipationChart 
} from '../components/PerformanceChart'
import { useData } from '../contexts/DataContext'
import toast from 'react-hot-toast'

const StateDashboard = () => {
  const { stateCode } = useParams()
  const navigate = useNavigate()
  const { fetchStatePerformance, fetchStates } = useData()
  
  const [stateData, setStateData] = useState(null)
  const [topDistricts, setTopDistricts] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear())

  useEffect(() => {
    loadStateData()
  }, [stateCode, selectedYear])

  const loadStateData = async () => {
    setIsLoading(true)
    try {
      const [performance, states] = await Promise.all([
        fetchStatePerformance(stateCode, selectedYear),
        fetchStates()
      ])
      
      setStateData(performance)
      
      // Find state name
      const state = states.find(s => s.stateCode === stateCode)
      if (state) {
        setStateData(prev => ({ ...prev, stateName: state.stateName }))
      }
    } catch (error) {
      toast.error('Failed to load state data')
    } finally {
      setIsLoading(false)
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin w-12 h-12 border-4 border-primary-600 border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-gray-600">Loading state data...</p>
        </div>
      </div>
    )
  }

  if (!stateData) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">State Not Found</h2>
          <p className="text-gray-600 mb-6">No data available for this state</p>
          <button 
            onClick={() => navigate('/')}
            className="btn-primary"
          >
            Go Back Home
          </button>
        </div>
      </div>
    )
  }

  const current = stateData.current
  const trends = stateData.trends
  const history = stateData.history || []

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => navigate('/')}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors duration-200"
              >
                <ArrowLeft className="w-6 h-6 text-gray-600" />
              </button>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  {stateData.stateName || stateData.state?.name || 'State'} Performance
                </h1>
                <p className="text-gray-600 hindi-text">
                  राज्य स्तर पर MGNREGA प्रदर्शन
                </p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <select
                value={selectedYear}
                onChange={(e) => setSelectedYear(parseInt(e.target.value))}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              >
                <option value={new Date().getFullYear()}>Current Year</option>
                <option value={new Date().getFullYear() - 1}>Last Year</option>
                <option value={new Date().getFullYear() - 2}>2 Years Ago</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {/* Performance Overview */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12"
        >
          <h2 className="text-2xl font-bold text-gray-900 mb-6">
            State Performance Overview
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <HouseholdsWorkedCard
              value={current?.totalHouseholdsWorked || 0}
              trend={trends?.householdsWorked}
              description="Total households that worked under MGNREGA"
            />
            <PersonDaysCard
              value={current?.totalPersondaysGenerated || 0}
              trend={trends?.persondaysGenerated}
              description="Total person days of employment generated"
            />
            <AvgDaysCard
              value={current?.avgDaysOfEmploymentPerHH || 0}
              trend={trends?.avgDaysEmployment}
              description="Average days of employment per household"
            />
            <WomenParticipationCard
              value={current?.womenParticipationPercent || 0}
              trend={trends?.womenParticipation}
              description="Percentage of women participation"
            />
          </div>
        </motion.section>

        {/* Performance Charts */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mb-12"
        >
          <h2 className="text-2xl font-bold text-gray-900 mb-6">
            State Performance Trends
          </h2>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <HouseholdsChart 
              data={history}
              title="Households Worked Over Time"
            />
            <PersonDaysChart 
              data={history}
              title="Person Days Generated Over Time"
            />
            <AvgDaysChart 
              data={history}
              title="Average Days per Household"
            />
            <WomenParticipationChart 
              data={history}
              title="Women Participation Over Time"
            />
          </div>
        </motion.section>

        {/* State Summary */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="mb-12"
        >
          <h2 className="text-2xl font-bold text-gray-900 mb-6">
            State Summary
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <BarChart3 className="w-5 h-5 mr-2 text-primary-600" />
                Performance Metrics
              </h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-gray-700">Total Districts</span>
                  <span className="font-semibold text-gray-900">
                    {current?.districtCount || 0}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-700">Households Worked</span>
                  <span className="font-semibold text-gray-900">
                    {(current?.totalHouseholdsWorked || 0).toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-700">Person Days Generated</span>
                  <span className="font-semibold text-gray-900">
                    {(current?.totalPersondaysGenerated || 0).toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-700">Average Days per HH</span>
                  <span className="font-semibold text-gray-900">
                    {(current?.avgDaysOfEmploymentPerHH || 0).toFixed(1)}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-700">Women Participation</span>
                  <span className="font-semibold text-gray-900">
                    {(current?.womenParticipationPercent || 0).toFixed(1)}%
                  </span>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <TrendingUp className="w-5 h-5 mr-2 text-success-600" />
                Recent Trends
              </h3>
              <div className="space-y-4">
                {Object.entries(trends || {}).map(([key, value]) => {
                  const isPositive = value > 0
                  const isNeutral = Math.abs(value) < 5
                  
                  return (
                    <div key={key} className="flex items-center justify-between">
                      <span className="text-gray-700 capitalize">
                        {key.replace(/([A-Z])/g, ' $1').trim()}
                      </span>
                      <div className={`flex items-center space-x-2 ${
                        isNeutral ? 'text-gray-500' : 
                        isPositive ? 'text-success-600' : 'text-red-600'
                      }`}>
                        {isPositive ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                        <span className="font-medium">
                          {isPositive ? '+' : ''}{value.toFixed(1)}%
                        </span>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        </motion.section>

        {/* Key Insights */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="mb-12"
        >
          <h2 className="text-2xl font-bold text-gray-900 mb-6">
            Key Insights
          </h2>
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center p-4 rounded-lg bg-primary-50">
                <div className="text-3xl font-bold text-primary-600 mb-2">
                  {(current?.totalHouseholdsWorked || 0).toLocaleString()}
                </div>
                <div className="text-sm text-gray-600">Total Households</div>
                <div className="text-xs hindi-text text-gray-500">कुल परिवार</div>
              </div>
              
              <div className="text-center p-4 rounded-lg bg-success-50">
                <div className="text-3xl font-bold text-success-600 mb-2">
                  {(current?.totalPersondaysGenerated || 0).toLocaleString()}
                </div>
                <div className="text-sm text-gray-600">Person Days</div>
                <div className="text-xs hindi-text text-gray-500">व्यक्ति दिवस</div>
              </div>
              
              <div className="text-center p-4 rounded-lg bg-warning-50">
                <div className="text-3xl font-bold text-warning-600 mb-2">
                  {(current?.womenParticipationPercent || 0).toFixed(1)}%
                </div>
                <div className="text-sm text-gray-600">Women Participation</div>
                <div className="text-xs hindi-text text-gray-500">महिला भागीदारी</div>
              </div>
            </div>
          </div>
        </motion.section>
      </div>
    </div>
  )
}

export default StateDashboard




