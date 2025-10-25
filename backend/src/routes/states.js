import express from 'express';
import Metric from '../models/Metric.js';
import { cacheMiddleware } from '../middleware/cache.js';

const router = express.Router();

// Get all states
router.get('/', cacheMiddleware(600), async (req, res) => {
  try {
    const states = await Metric.aggregate([
      {
        $group: {
          _id: {
            stateCode: '$stateCode',
            stateName: '$stateName'
          },
          districtCount: { $sum: 1 }
        }
      },
      {
        $project: {
          _id: 0,
          stateCode: '$_id.stateCode',
          stateName: '$_id.stateName',
          districtCount: '$districtCount'
        }
      },
      { $sort: { stateName: 1 } }
    ]);

    res.json({
      success: true,
      data: states,
      count: states.length
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch states',
      error: error.message
    });
  }
});

// Get state performance
router.get('/:stateCode/performance', cacheMiddleware(60), async (req, res) => {
  try {
    const { stateCode } = req.params;
    const { year, months = 12 } = req.query;

    const performance = await Metric.getStatePerformance(
      stateCode,
      year ? parseInt(year) : null
    );

    if (!performance.length) {
      return res.status(404).json({
        success: false,
        message: 'No performance data found for this state'
      });
    }

    // Calculate trends
    const current = performance[0];
    const previous = performance[1];
    
    const trends = {
      householdsWorked: previous ? 
        ((current.totalHouseholdsWorked - previous.totalHouseholdsWorked) / previous.totalHouseholdsWorked * 100) : 0,
      persondaysGenerated: previous ? 
        ((current.totalPersondaysGenerated - previous.totalPersondaysGenerated) / previous.totalPersondaysGenerated * 100) : 0,
      avgDaysEmployment: previous ? 
        ((current.avgDaysOfEmploymentPerHH - previous.avgDaysOfEmploymentPerHH) / previous.avgDaysOfEmploymentPerHH * 100) : 0,
      womenParticipation: previous ? 
        ((current.womenParticipationPercent - previous.womenParticipationPercent) / previous.womenParticipationPercent * 100) : 0
    };

    res.json({
      success: true,
      data: {
        state: {
          code: stateCode,
          name: performance[0]._id ? 'State' : 'Unknown'
        },
        current: {
          year: current._id.year,
          month: current._id.month,
          totalHouseholdsWorked: current.totalHouseholdsWorked,
          totalPersondaysGenerated: current.totalPersondaysGenerated,
          avgDaysOfEmploymentPerHH: current.avgDaysOfEmploymentPerHH,
          womenParticipationPercent: current.womenParticipationPercent,
          districtCount: current.districtCount
        },
        trends,
        history: performance.slice(0, parseInt(months))
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch state performance',
      error: error.message
    });
  }
});

// Get top performing districts in state
router.get('/:stateCode/top-districts', cacheMiddleware(300), async (req, res) => {
  try {
    const { stateCode } = req.params;
    const { year, limit = 10, metric = 'totalPersondaysGenerated' } = req.query;

    const query = { stateCode };
    if (year) query.year = parseInt(year);

    const topDistricts = await Metric.find(query)
      .sort({ [metric]: -1 })
      .limit(parseInt(limit))
      .select('districtName districtCode totalHouseholdsWorked totalPersondaysGenerated avgDaysOfEmploymentPerHH womenParticipationPercent year month');

    res.json({
      success: true,
      data: topDistricts,
      count: topDistricts.length
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch top districts',
      error: error.message
    });
  }
});

export default router;




