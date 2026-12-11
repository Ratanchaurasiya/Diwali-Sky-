import { sendJsonResponse } from '../server/httpUtils.js';
import { getRequestOrigin } from '../server/seoRoutes.js';
import { handleSiteVisitsList } from '../server/siteVisitService.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return sendJsonResponse(res, 405, { success: false, message: 'Method Not Allowed' }, { Allow: 'GET' });
  }
  const url = new URL(req.url || '/', getRequestOrigin(req));
  return handleSiteVisitsList(req, res, url, process.cwd());
}
