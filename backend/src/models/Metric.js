import mongoose from 'mongoose';

const metricSchema = new mongoose.Schema({
  stateCode: { type: String, required: true, index: true },
  stateName: { type: String, required: true },
  districtCode: { type: String, required: true, index: true },
  districtName: { type: String, required: true },
  year: { type: Number, required: true, index: true },
  month: { type: Number, required: true, index: true },
  totalHouseholdsWorked: { type: Number, default: 0 },
  totalPersondaysGenerated: { type: Number, default: 0 },
  avgDaysOfEmploymentPerHH: { type: Number, default: 0 },
  womenParticipationPercent: { type: Number, default: 0 },
  raw: { type: mongoose.Schema.Types.Mixed },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
}, {
  timestamps: true
});

// Compound indexes for efficient queries
metricSchema.index({ stateCode: 1, districtCode: 1, year: 1, month: 1 }, { unique: true });
metricSchema.index({ stateName: 1, districtName: 1 });
metricSchema.index({ year: 1, month: 1 });

// Virtual for formatted date
metricSchema.virtual('date').get(function() {
  return new Date(this.year, this.month - 1);
});

// Static method to get district performance
metricSchema.statics.getDistrictPerformance = async function(districtCode, year = null) {
  const query = { districtCode };
  if (year) query.year = year;
  
  return await this.find(query)
    .sort({ year: -1, month: -1 })
    .limit(12); // Last 12 months
};

// Static method to get state performance
metricSchema.statics.getStatePerformance = async function(stateCode, year = null) {
  const query = { stateCode };
  if (year) query.year = year;
  
  return await this.aggregate([
    { $match: query },
    {
      $group: {
        _id: { year: '$year', month: '$month' },
        totalHouseholdsWorked: { $sum: '$totalHouseholdsWorked' },
        totalPersondaysGenerated: { $sum: '$totalPersondaysGenerated' },
        avgDaysOfEmploymentPerHH: { $avg: '$avgDaysOfEmploymentPerHH' },
        womenParticipationPercent: { $avg: '$womenParticipationPercent' },
        districtCount: { $sum: 1 }
      }
    },
    { $sort: { '_id.year': -1, '_id.month': -1 } }
  ]);
};

// Static method to search districts
metricSchema.statics.searchDistricts = async function(query, limit = 20) {
  const regex = new RegExp(query, 'i');
  return await this.distinct('districtName', {
    $or: [
      { districtName: regex },
      { stateName: regex }
    ]
  }).limit(limit);
};

export default mongoose.model('Metric', metricSchema);




