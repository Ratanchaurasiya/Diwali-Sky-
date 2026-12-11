import { handleBrochureEnquiryPost } from '../server/brochureService.js';
import { sendJsonResponse } from '../server/httpUtils.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return sendJsonResponse(res, 405, { success: false, message: 'Method Not Allowed' }, { Allow: 'POST' });
  }
  return handleBrochureEnquiryPost(req, res, process.cwd());
}
