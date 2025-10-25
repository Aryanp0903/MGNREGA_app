import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft, TrendingUp, TrendingDown, Users, Calendar, Clock, UserCheck, MapPin, BarChart3 } from 'lucide-react'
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

const DistrictDashboard = () => {
  const { districtCode } = useParams()
  const navigate = useNavigate()
  const { fetchDistrictPerformance, fetchDistrictComparison } = useData()
  
  const [districtData, setDistrictData] = useState(null)
  const [comparisonData, setComparisonData] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear())

  useEffect(() => {
    loadDistrictData()
  }, [districtCode, selectedYear])

  const loadDistrictData = async () => {
    setIsLoading(true)
    try {
      const [performance, comparison] = await Promise.all([
        fetchDistrictPerformance(districtCode, selectedYear),
        fetchDistrictComparison(districtCode, selectedYear)
      ])
      
      setDistrictData(performance)
      setComparisonData(comparison)
    } catch (error) {
      toast.error('Failed to load district data')
    } finally {
      setIsLoading(false)
    }
  }

  const getPerformanceStatus = (trend) => {
    if (trend > 5) return { status: 'excellent', color: 'success', icon: TrendingUp }
    if (trend > 0) return { status: 'good', color: 'primary', icon: TrendingUp }
    if (trend > -5) return { status: 'average', color: 'warning', icon: TrendingDown }
    return { status: 'needs_improvement', color: 'red', icon: TrendingDown }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin w-12 h-12 border-4 border-primary-600 border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-gray-600">Loading district data...</p>
        </div>
      </div>
    )
  }

  if (!districtData) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">District Not Found</h2>
          <p className="text-gray-600 mb-6">No data available for this district</p>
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

  const current = districtData.current
  const trends = districtData.trends
  const history = districtData.history || []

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
                  {districtData.district.name}
                </h1>
                <p className="text-gray-600 hindi-text">
                  {districtData.district.state} में स्थित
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
            Performance Overview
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
            Performance Trends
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

        {/* State Comparison */}
        {comparisonData && (
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="mb-12"
          >
            <h2 className="text-2xl font-bold text-gray-900 mb-6">
              Comparison with State Average
            </h2>
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {Object.entries(comparisonData.performance || {}).map(([key, value]) => {
                  const isPositive = value > 0
                  const isNeutral = Math.abs(value) < 5
                  
                  return (
                    <div key={key} className="text-center p-4 rounded-lg bg-gray-50">
                      <div className="text-2xl font-bold text-gray-900 mb-2">
                        {isPositive ? '+' : ''}{value.toFixed(1)}%
                      </div>
                      <div className="text-sm text-gray-600 capitalize">
                        {key.replace(/([A-Z])/g, ' $1').trim()}
                      </div>
                      <div className={`text-xs mt-1 ${
                        isNeutral ? 'text-gray-500' : 
                        isPositive ? 'text-success-600' : 'text-red-600'
                      }`}>
                        {isNeutral ? 'Same as state average' :
                         isPositive ? 'Above state average' : 'Below state average'}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </motion.section>
        )}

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
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Performance Summary
              </h3>
              <ul className="space-y-3">
                <li className="flex items-center space-x-3">
                  <div className="w-2 h-2 bg-primary-600 rounded-full"></div>
                  <span className="text-gray-700">
                    {current?.totalHouseholdsWorked?.toLocaleString() || 0} households worked
                  </span>
                </li>
                <li className="flex items-center space-x-3">
                  <div className="w-2 h-2 bg-success-600 rounded-full"></div>
                  <span className="text-gray-700">
                    {current?.totalPersondaysGenerated?.toLocaleString() || 0} person days generated
                  </span>
                </li>
                <li className="flex items-center space-x-3">
                  <div className="w-2 h-2 bg-warning-600 rounded-full"></div>
                  <span className="text-gray-700">
                    {current?.avgDaysOfEmploymentPerHH?.toFixed(1) || 0} average days per household
                  </span>
                </li>
                <li className="flex items-center space-x-3">
                  <div className="w-2 h-2 bg-purple-600 rounded-full"></div>
                  <span className="text-gray-700">
                    {current?.womenParticipationPercent?.toFixed(1) || 0}% women participation
                  </span>
                </li>
              </ul>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Recent Trends
              </h3>
              <div className="space-y-3">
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
      </div>
    </div>
  )
}

export default DistrictDashboard




