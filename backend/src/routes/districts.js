import express from 'express';
import Metric from '../models/Metric.js';
import { cacheMiddleware } from '../middleware/cache.js';

const router = express.Router();

// Get all districts
router.get('/', cacheMiddleware(300), async (req, res) => {
  try {
    const { state, search, limit = 50 } = req.query;
    
    let query = {};
    if (state) query.stateCode = state;
    
    const districts = await Metric.aggregate([
      { $match: query },
      {
        $group: {
          _id: {
            stateCode: '$stateCode',
            stateName: '$stateName',
            districtCode: '$districtCode',
            districtName: '$districtName'
          }
        }
      },
      {
        $project: {
          _id: 0,
          stateCode: '$_id.stateCode',
          stateName: '$_id.stateName',
          districtCode: '$_id.districtCode',
          districtName: '$_id.districtName'
        }
      },
      { $sort: { stateName: 1, districtName: 1 } },
      { $limit: parseInt(limit) }
    ]);

    res.json({
      success: true,
      data: districts,
      count: districts.length
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch districts',
      error: error.message
    });
  }
});

// Search districts
router.get('/search', cacheMiddleware(180), async (req, res) => {
  try {
    const { q, limit = 20 } = req.query;
    
    if (!q || q.length < 2) {
      return res.json({
        success: true,
        data: [],
        count: 0
      });
    }

    const districts = await Metric.aggregate([
      {
        $match: {
          $or: [
            { districtName: { $regex: q, $options: 'i' } },
            { stateName: { $regex: q, $options: 'i' } }
          ]
        }
      },
      {
        $group: {
          _id: {
            stateCode: '$stateCode',
            stateName: '$stateName',
            districtCode: '$districtCode',
            districtName: '$districtName'
          }
        }
      },
      {
        $project: {
          _id: 0,
          stateCode: '$_id.stateCode',
          stateName: '$_id.stateName',
          districtCode: '$_id.districtCode',
          districtName: '$_id.districtName'
        }
      },
      { $sort: { districtName: 1 } },
      { $limit: parseInt(limit) }
    ]);

    res.json({
      success: true,
      data: districts,
      count: districts.length
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to search districts',
      error: error.message
    });
  }
});

// Get district performance
router.get('/:districtCode/performance', cacheMiddleware(60), async (req, res) => {
  try {
    const { districtCode } = req.params;
    const { year, months = 12 } = req.query;

    const performance = await Metric.getDistrictPerformance(
      districtCode, 
      year ? parseInt(year) : null
    );

    if (!performance.length) {
      return res.status(404).json({
        success: false,
        message: 'No performance data found for this district'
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
        district: {
          code: current.districtCode,
          name: current.districtName,
          state: current.stateName
        },
        current: {
          year: current.year,
          month: current.month,
          totalHouseholdsWorked: current.totalHouseholdsWorked,
          totalPersondaysGenerated: current.totalPersondaysGenerated,
          avgDaysOfEmploymentPerHH: current.avgDaysOfEmploymentPerHH,
          womenParticipationPercent: current.womenParticipationPercent
        },
        trends,
        history: performance.slice(0, parseInt(months))
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch district performance',
      error: error.message
    });
  }
});

// Get district comparison with state average
router.get('/:districtCode/compare', cacheMiddleware(300), async (req, res) => {
  try {
    const { districtCode } = req.params;
    const { year } = req.query;

    const districtData = await Metric.findOne({
      districtCode,
      year: year ? parseInt(year) : new Date().getFullYear()
    }).sort({ month: -1 });

    if (!districtData) {
      return res.status(404).json({
        success: false,
        message: 'No data found for this district'
      });
    }

    const stateAverage = await Metric.aggregate([
      {
        $match: {
          stateCode: districtData.stateCode,
          year: districtData.year,
          month: districtData.month
        }
      },
      {
        $group: {
          _id: null,
          avgHouseholdsWorked: { $avg: '$totalHouseholdsWorked' },
          avgPersondaysGenerated: { $avg: '$totalPersondaysGenerated' },
          avgDaysEmployment: { $avg: '$avgDaysOfEmploymentPerHH' },
          avgWomenParticipation: { $avg: '$womenParticipationPercent' },
          districtCount: { $sum: 1 }
        }
      }
    ]);

    const comparison = {
      district: {
        householdsWorked: districtData.totalHouseholdsWorked,
        persondaysGenerated: districtData.totalPersondaysGenerated,
        avgDaysEmployment: districtData.avgDaysOfEmploymentPerHH,
        womenParticipation: districtData.womenParticipationPercent
      },
      stateAverage: stateAverage[0] || {},
      performance: stateAverage[0] ? {
        householdsWorked: ((districtData.totalHouseholdsWorked - stateAverage[0].avgHouseholdsWorked) / stateAverage[0].avgHouseholdsWorked * 100),
        persondaysGenerated: ((districtData.totalPersondaysGenerated - stateAverage[0].avgPersondaysGenerated) / stateAverage[0].avgPersondaysGenerated * 100),
        avgDaysEmployment: ((districtData.avgDaysOfEmploymentPerHH - stateAverage[0].avgDaysEmployment) / stateAverage[0].avgDaysEmployment * 100),
        womenParticipation: ((districtData.womenParticipationPercent - stateAverage[0].avgWomenParticipation) / stateAverage[0].avgWomenParticipation * 100)
      } : {}
    };

    res.json({
      success: true,
      data: comparison
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch comparison data',
      error: error.message
    });
  }
});

export default router;




