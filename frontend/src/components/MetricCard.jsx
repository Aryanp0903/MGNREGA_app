import React from 'react'
import { motion } from 'framer-motion'
import { TrendingUp, TrendingDown, Minus, Users, Calendar, Clock, UserCheck } from 'lucide-react'

const MetricCard = ({ 
  title, 
  value, 
  unit = '', 
  trend = null, 
  icon: Icon, 
  description,
  hindiTitle,
  color = 'primary'
}) => {
  const getTrendIcon = () => {
    if (trend === null) return <Minus className="w-4 h-4" />
    return trend > 0 ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />
  }

  const getTrendColor = () => {
    if (trend === null) return 'text-gray-500'
    return trend > 0 ? 'text-success-600' : 'text-red-600'
  }

  const getColorClasses = () => {
    const colors = {
      primary: 'bg-primary-50 border-primary-200 text-primary-700',
      success: 'bg-success-50 border-success-200 text-success-700',
      warning: 'bg-warning-50 border-warning-200 text-warning-700',
      purple: 'bg-purple-50 border-purple-200 text-purple-700'
    }
    return colors[color] || colors.primary
  }

  const formatValue = (val) => {
    if (typeof val !== 'number') return val
    
    if (val >= 10000000) {
      return `${(val / 10000000).toFixed(1)}Cr`
    } else if (val >= 100000) {
      return `${(val / 100000).toFixed(1)}L`
    } else if (val >= 1000) {
      return `${(val / 1000).toFixed(1)}K`
    }
    return val.toLocaleString()
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -2, scale: 1.02 }}
      className={`metric-card border-2 ${getColorClasses()}`}
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div className={`p-3 rounded-lg ${getColorClasses()}`}>
            <Icon className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-semibold text-lg text-gray-900">{title}</h3>
            {hindiTitle && (
              <p className="text-sm hindi-text text-gray-600">{hindiTitle}</p>
            )}
          </div>
        </div>
        
        {trend !== null && (
          <div className={`flex items-center space-x-1 ${getTrendColor()}`}>
            {getTrendIcon()}
            <span className="text-sm font-medium">
              {Math.abs(trend).toFixed(1)}%
            </span>
          </div>
        )}
      </div>

      <div className="mb-2">
        <div className="metric-value text-4xl font-bold text-gray-900">
          {formatValue(value)}
          {unit && <span className="text-lg text-gray-500 ml-1">{unit}</span>}
        </div>
      </div>

      {description && (
        <p className="text-sm text-gray-600 mb-3">{description}</p>
      )}

      {trend !== null && (
        <div className="text-xs text-gray-500">
          {trend > 0 ? 'Increased' : 'Decreased'} from previous period
          <span className="hindi-text block">पिछली अवधि से {trend > 0 ? 'बढ़ा' : 'घटा'}</span>
        </div>
      )}
    </motion.div>
  )
}

// Predefined metric cards for common MGNREGA metrics
export const HouseholdsWorkedCard = ({ value, trend, description }) => (
  <MetricCard
    title="Households Worked"
    hindiTitle="काम करने वाले परिवार"
    value={value}
    trend={trend}
    icon={Users}
    description={description}
    color="primary"
  />
)

export const PersonDaysCard = ({ value, trend, description }) => (
  <MetricCard
    title="Person Days Generated"
    hindiTitle="उत्पन्न व्यक्ति दिवस"
    value={value}
    trend={trend}
    icon={Calendar}
    description={description}
    color="success"
  />
)

export const AvgDaysCard = ({ value, trend, description }) => (
  <MetricCard
    title="Average Days per Household"
    hindiTitle="प्रति परिवार औसत दिन"
    value={value}
    trend={trend}
    icon={Clock}
    description={description}
    color="warning"
  />
)

export const WomenParticipationCard = ({ value, trend, description }) => (
  <MetricCard
    title="Women Participation"
    hindiTitle="महिला भागीदारी"
    value={value}
    trend={trend}
    icon={UserCheck}
    description={description}
    color="purple"
    unit="%"
  />
)

export default MetricCard





