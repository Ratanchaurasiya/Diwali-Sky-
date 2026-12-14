import { sendSitemapResponse } from '../server/seoRoutes.js';

export default function handler(req, res) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { Allow: 'GET, HEAD', 'Content-Type': 'text/plain; charset=utf-8' });
    return res.end('Method Not Allowed');
  }
  return sendSitemapResponse(req, res, 'https://diwali.rctechnosolutions.tech');
}
