import { getDashboardSummary } from '../services/dashboardService.js';

export async function summary(req, res) {
  res.json(await getDashboardSummary(req.user._id, req.query));
}
