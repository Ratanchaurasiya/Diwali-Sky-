import { handleBrochureAccessGet } from '../../server/brochureService.js';
import { sendJsonResponse } from '../../server/httpUtils.js';
import { getRequestOrigin } from '../../server/seoRoutes.js';

export default async function handler(req, res) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    return sendJsonResponse(
      res,
      405,
      { success: false, message: 'Method Not Allowed' },
      { Allow: 'GET, HEAD' }
    );
  }
  const url = new URL(req.url || '/', getRequestOrigin(req));
  return handleBrochureAccessGet(req, res, url, process.cwd());
}
