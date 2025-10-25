import React from 'react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts'
import { motion } from 'framer-motion'

const PerformanceChart = ({ 
  data, 
  type = 'line', 
  title, 
  dataKey, 
  color = '#0ea5e9',
  hindiTitle,
  height = 300 
}) => {
  const formatMonth = (month) => {
    const months = [
      'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
      'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
    ]
    return months[month - 1] || month
  }

  const formatTooltipValue = (value) => {
    if (typeof value !== 'number') return value
    
    if (value >= 10000000) {
      return `${(value / 10000000).toFixed(1)}Cr`
    } else if (value >= 100000) {
      return `${(value / 100000).toFixed(1)}L`
    } else if (value >= 1000) {
      return `${(value / 1000).toFixed(1)}K`
    }
    return value.toLocaleString()
  }

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-4 border border-gray-200 rounded-lg shadow-lg">
          <p className="font-semibold text-gray-900">
            {label ? `${formatMonth(label)} ${payload[0].payload.year}` : ''}
          </p>
          <p className="text-sm" style={{ color: payload[0].color }}>
            {payload[0].name}: {formatTooltipValue(payload[0].value)}
          </p>
        </div>
      )
    }
    return null
  }

  const chartData = data?.map(item => ({
    ...item,
    monthName: formatMonth(item.month),
    displayValue: formatTooltipValue(item[dataKey])
  })) || []

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-xl shadow-sm border border-gray-200 p-6"
    >
      <div className="mb-6">
        <h3 className="text-xl font-bold text-gray-900">{title}</h3>
        {hindiTitle && (
          <p className="text-sm hindi-text text-gray-600">{hindiTitle}</p>
        )}
      </div>

      <div style={{ height: `${height}px` }}>
        <ResponsiveContainer width="100%" height="100%">
          {type === 'line' ? (
            <LineChart data={chartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis 
                dataKey="monthName" 
                stroke="#666"
                fontSize={12}
                tickLine={false}
                axisLine={false}
              />
              <YAxis 
                stroke="#666"
                fontSize={12}
                tickLine={false}
                axisLine={false}
                tickFormatter={formatTooltipValue}
              />
              <Tooltip content={<CustomTooltip />} />
              <Line 
                type="monotone" 
                dataKey={dataKey} 
                stroke={color}
                strokeWidth={3}
                dot={{ fill: color, strokeWidth: 2, r: 4 }}
                activeDot={{ r: 6, stroke: color, strokeWidth: 2 }}
              />
            </LineChart>
          ) : (
            <BarChart data={chartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis 
                dataKey="monthName" 
                stroke="#666"
                fontSize={12}
                tickLine={false}
                axisLine={false}
              />
              <YAxis 
                stroke="#666"
                fontSize={12}
                tickLine={false}
                axisLine={false}
                tickFormatter={formatTooltipValue}
              />
              <Tooltip content={<CustomTooltip />} />
              <Bar 
                dataKey={dataKey} 
                fill={color}
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          )}
        </ResponsiveContainer>
      </div>
    </motion.div>
  )
}

// Predefined chart components for common MGNREGA metrics
export const HouseholdsChart = ({ data, title = "Households Worked Over Time" }) => (
  <PerformanceChart
    data={data}
    title={title}
    hindiTitle="समय के साथ काम करने वाले परिवार"
    dataKey="totalHouseholdsWorked"
    color="#0ea5e9"
  />
)

export const PersonDaysChart = ({ data, title = "Person Days Generated Over Time" }) => (
  <PerformanceChart
    data={data}
    title={title}
    hindiTitle="समय के साथ उत्पन्न व्यक्ति दिवस"
    dataKey="totalPersondaysGenerated"
    color="#22c55e"
  />
)

export const AvgDaysChart = ({ data, title = "Average Days per Household" }) => (
  <PerformanceChart
    data={data}
    title={title}
    hindiTitle="प्रति परिवार औसत दिन"
    dataKey="avgDaysOfEmploymentPerHH"
    color="#f59e0b"
  />
)

export const WomenParticipationChart = ({ data, title = "Women Participation Over Time" }) => (
  <PerformanceChart
    data={data}
    title={title}
    hindiTitle="समय के साथ महिला भागीदारी"
    dataKey="womenParticipationPercent"
    color="#8b5cf6"
    unit="%"
  />
)

export default PerformanceChart





