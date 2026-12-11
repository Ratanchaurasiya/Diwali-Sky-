import { sendJsonResponse } from '../server/httpUtils.js';

export default function handler(req, res) {
  if (req.method !== 'GET') {
    return sendJsonResponse(res, 405, { success: false, message: 'Method Not Allowed' }, { Allow: 'GET' });
  }
  return sendJsonResponse(res, 200, { status: 'ok', project: 'DIWALI SKYZ' });
}
