import { sendJsonResponse } from '../server/httpUtils.js';
import { handleSiteVisitPost } from '../server/siteVisitService.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return sendJsonResponse(res, 405, { success: false, message: 'Method Not Allowed' }, { Allow: 'POST' });
  }
  return handleSiteVisitPost(req, res, process.cwd());
}
