import React from 'react'
import { motion } from 'framer-motion'
import { Users, Target, Globe, Shield, Heart, BookOpen, Phone, Mail } from 'lucide-react'

const About = () => {
  const features = [
    {
      icon: Users,
      title: "For Rural Citizens",
      hindi: "ग्रामीण नागरिकों के लिए",
      description: "Designed specifically for rural India with simple, easy-to-understand interface"
    },
    {
      icon: Target,
      title: "Transparent Data",
      hindi: "पारदर्शी डेटा",
      description: "Access real-time MGNREGA performance data for your district"
    },
    {
      icon: Globe,
      title: "Location-Based",
      hindi: "स्थान आधारित",
      description: "Automatically detect your district or search manually"
    },
    {
      icon: Shield,
      title: "Reliable",
      hindi: "विश्वसनीय",
      description: "Built with production-ready architecture and data caching"
    }
  ]

  const stats = [
    { number: "12.15 Cr", label: "Rural Indians Benefited (2025)", hindi: "ग्रामीण भारतीय लाभान्वित" },
    { number: "100+", label: "Districts Covered", hindi: "जिले कवर" },
    { number: "Real-time", label: "Data Updates", hindi: "डेटा अपडेट" },
    { number: "Free", label: "Public Access", hindi: "सार्वजनिक पहुंच" }
  ]

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <motion.section 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="bg-gradient-to-br from-primary-500 to-primary-700 text-white py-20"
      >
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <motion.h1 
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="text-4xl md:text-6xl font-bold mb-6"
            >
              About MGNREGA Dashboard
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
              className="text-lg mb-12 text-primary-200 max-w-3xl mx-auto"
            >
              A citizen-friendly dashboard to understand MGNREGA performance 
              in your district. Built for rural India with simple, accessible design.
            </motion.p>
          </div>
        </div>
      </motion.section>

      {/* What is MGNREGA */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-center mb-12"
            >
              <h2 className="text-3xl font-bold text-gray-900 mb-6">
                What is MGNREGA?
              </h2>
              <p className="text-lg text-gray-600 hindi-text mb-4">
                महात्मा गांधी राष्ट्रीय ग्रामीण रोजगार गारंटी अधिनियम
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="bg-primary-50 rounded-xl p-8 mb-8"
            >
              <p className="text-lg text-gray-700 leading-relaxed mb-6">
                The Mahatma Gandhi National Rural Employment Guarantee Act (MGNREGA) is one of the 
                largest welfare programs in the world. It guarantees 100 days of wage employment 
                in a financial year to every rural household whose adult members volunteer to do 
                unskilled manual work.
              </p>
              <p className="text-lg text-gray-700 leading-relaxed">
                In 2025 alone, 12.15 crore rural Indians have benefited from this program, making 
                it a crucial part of rural development and employment generation in India.
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="max-w-6xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-center mb-12"
            >
              <h2 className="text-3xl font-bold text-gray-900 mb-4">
                Why This Dashboard?
              </h2>
              <p className="text-lg text-gray-600 hindi-text">
                आपके जिले के MGNREGA प्रदर्शन को समझने के लिए
              </p>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {features.map((feature, index) => {
                const Icon = feature.icon
                return (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 * index }}
                    whileHover={{ y: -5 }}
                    className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 text-center hover:shadow-md transition-shadow duration-200"
                  >
                    <div className="bg-primary-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Icon className="w-8 h-8 text-primary-600" />
                    </div>
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">
                      {feature.title}
                    </h3>
                    <p className="text-sm hindi-text text-gray-600 mb-3">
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

      {/* Statistics */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <div className="max-w-6xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-center mb-12"
            >
              <h2 className="text-3xl font-bold text-gray-900 mb-4">
                Impact by Numbers
              </h2>
              <p className="text-lg text-gray-600 hindi-text">
                संख्याओं में प्रभाव
              </p>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {stats.map((stat, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 * index }}
                  className="text-center p-6 bg-gradient-to-br from-primary-500 to-primary-600 text-white rounded-xl"
                >
                  <div className="text-4xl font-bold mb-2">
                    {stat.number}
                  </div>
                  <div className="text-lg font-medium mb-1">
                    {stat.label}
                  </div>
                  <div className="text-sm text-primary-100 hindi-text">
                    {stat.hindi}
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* How to Use */}
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-center mb-12"
            >
              <h2 className="text-3xl font-bold text-gray-900 mb-4">
                How to Use This Dashboard
              </h2>
              <p className="text-lg text-gray-600 hindi-text">
                इस डैशबोर्ड का उपयोग कैसे करें
              </p>
            </motion.div>

            <div className="space-y-8">
              {[
                {
                  step: "1",
                  title: "Select Your District",
                  hindi: "अपना जिला चुनें",
                  description: "Use the district selector to find your district. You can search by name or use location detection.",
                  icon: Globe
                },
                {
                  step: "2",
                  title: "View Performance Data",
                  hindi: "प्रदर्शन डेटा देखें",
                  description: "See key metrics like households worked, person days generated, and women participation.",
                  icon: Target
                },
                {
                  step: "3",
                  title: "Compare Trends",
                  hindi: "रुझानों की तुलना करें",
                  description: "View historical data and trends to understand how your district is performing over time.",
                  icon: BookOpen
                },
                {
                  step: "4",
                  title: "Share Insights",
                  hindi: "अंतर्दृष्टि साझा करें",
                  description: "Use the data to understand your district's MGNREGA performance and share with others.",
                  icon: Heart
                }
              ].map((item, index) => {
                const Icon = item.icon
                return (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 * index }}
                    className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 flex items-start space-x-4"
                  >
                    <div className="bg-primary-600 text-white w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg flex-shrink-0">
                      {item.step}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <Icon className="w-6 h-6 text-primary-600" />
                        <h3 className="text-xl font-semibold text-gray-900">
                          {item.title}
                        </h3>
                      </div>
                      <p className="text-sm hindi-text text-gray-600 mb-2">
                        {item.hindi}
                      </p>
                      <p className="text-gray-700">
                        {item.description}
                      </p>
                    </div>
                  </motion.div>
                )
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Contact/Support */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <h2 className="text-3xl font-bold text-gray-900 mb-6">
                Need Help?
              </h2>
              <p className="text-lg text-gray-600 mb-8 hindi-text">
                सहायता चाहिए?
              </p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="bg-gray-50 p-6 rounded-xl">
                  <Phone className="w-8 h-8 text-primary-600 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    Technical Support
                  </h3>
                  <p className="text-gray-600">
                    For technical issues with the dashboard
                  </p>
                </div>
                
                <div className="bg-gray-50 p-6 rounded-xl">
                  <Mail className="w-8 h-8 text-primary-600 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    Data Questions
                  </h3>
                  <p className="text-gray-600">
                    For questions about MGNREGA data
                  </p>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>
    </div>
  )
}

export default About




