import 'dotenv/config';
import mongoose from 'mongoose';
import axios from 'axios';
import pRetry from 'p-retry';
import Metric from '../models/Metric.js';

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://mongo:27017/mgnrega';
const API_KEY = process.env.DATA_GOV_API_KEY || '';
const BASE_URL = 'https://api.data.gov.in/resource';
// NOTE: Replace with the correct resource ID for MGNREGA monthly district performance
const RESOURCE_ID = process.env.MGNREGA_RESOURCE_ID || '';

async function fetchPage(offset, limit, filters) {
	const params = {
		api-key: API_KEY,
		format: 'json',
		offset,
		limit,
		...filters
	};
	return await pRetry(async () => {
		const { data } = await axios.get(`${BASE_URL}/${RESOURCE_ID}`, { params });
		if (!data || !data.records) throw new Error('Invalid response');
		return data.records;
	}, { retries: 4 });
}

function normalize(record) {
	return {
		stateCode: record.state_code || record.state_cd || '',
		stateName: record.state_name || record.state || '',
		districtCode: record.district_code || record.dist_cd || '',
		districtName: record.district_name || record.district || '',
		year: Number(record.fy || record.year || record.yr) || new Date().getFullYear(),
		month: Number(record.month || record.mn) || 1,
		raw: record,
		totalHouseholdsWorked: Number(record.hh_worked || record.households_worked) || undefined,
		totalPersondaysGenerated: Number(record.persondays || record.persondays_generated) || undefined,
		avgDaysOfEmploymentPerHH: Number(record.avg_days || record.avg_days_employment_per_hh) || undefined,
		womenParticipationPercent: Number(record.women_pct || record.women_participation_percent) || undefined
	};
}

async function upsert(records) {
	const ops = records.map((r) => ({
		updateOne: {
			filter: { stateCode: r.stateCode, districtCode: r.districtCode, year: r.year, month: r.month },
			update: { $set: r },
			upsert: true
		}
	}));
	if (ops.length) await Metric.bulkWrite(ops, { ordered: false });
}

export async function runSync({ stateCode, year } = {}) {
	await mongoose.connect(MONGODB_URI, { dbName: 'mgnrega' });
	let offset = 0;
	const limit = 100;
	const filters = {};
	if (stateCode) filters.state_code = stateCode;
	if (year) filters.year = String(year);
	for (;;) {
		const page = await fetchPage(offset, limit, filters);
		if (!page.length) break;
		const normalized = page.map(normalize);
		await upsert(normalized);
		offset += limit;
	}
	await mongoose.disconnect();
}

if (process.argv[1] && process.argv[1].endsWith('sync.js')) {
	runSync().then(() => {
		console.log('Sync completed');
		process.exit(0);
	}).catch((e) => {
		console.error(e);
		process.exit(1);
	});
}
