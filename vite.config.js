import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import {
  handleBrochureAccessGet,
  handleBrochureEnquiriesList,
  handleBrochureEnquiryPost,
  sendJsonResponse,
} from './server/brochureService.js';
import { sendRobotsResponse, sendSitemapResponse } from './server/seoRoutes.js';
import { handleSiteVisitPost, handleSiteVisitsList } from './server/siteVisitService.js';

function devSiteVisitApiPlugin() {
  const rootDir = process.cwd();

  return {
    name: 'diwali-skyz-site-visit-api',
    configureServer(server) {
      server.middlewares.use('/brochure', (_req, res) => {
        return sendJsonResponse(res, 403, {
          success: false,
          message: 'Direct access to brochure files is disabled. Please submit the brochure enquiry form.',
        });
      });

      server.middlewares.use('/private', (_req, res) => {
        return sendJsonResponse(res, 403, {
          success: false,
          message: 'Direct access to protected assets is disabled.',
        });
      });

      server.middlewares.use('/data', (_req, res) => {
        return sendJsonResponse(res, 403, {
          success: false,
          message: 'Direct access to data files is disabled.',
        });
      });

      server.middlewares.use('/robots.txt', (req, res, next) => {
        if (req.method !== 'GET' && req.method !== 'HEAD') return next();
        return sendRobotsResponse(req, res, 'http://localhost:5173');
      });

      server.middlewares.use('/sitemap.xml', (req, res, next) => {
        if (req.method !== 'GET' && req.method !== 'HEAD') return next();
        return sendSitemapResponse(req, res, 'http://localhost:5173');
      });

      server.middlewares.use('/api/health', (req, res, next) => {
        if (req.method !== 'GET') return next();
        return sendJsonResponse(res, 200, { status: 'ok', project: 'DIWALI SKYZ' });
      });

      server.middlewares.use('/api/brochure-enquiry', async (req, res, next) => {
        if (req.method !== 'POST') return next();
        return handleBrochureEnquiryPost(req, res, rootDir);
      });

      server.middlewares.use('/api/brochure/access', async (req, res, next) => {
        if (req.method !== 'GET' && req.method !== 'HEAD') return next();
        const url = new URL(req.url || '/', 'http://localhost');
        return handleBrochureAccessGet(req, res, url, rootDir);
      });

      server.middlewares.use('/api/brochure-enquiries', async (req, res, next) => {
        if (req.method !== 'GET') return next();
        const url = new URL(req.url || '/', 'http://localhost');
        return handleBrochureEnquiriesList(req, res, url, rootDir);
      });

      server.middlewares.use('/api/admin/brochure-enquiries', async (req, res, next) => {
        if (req.method !== 'GET') return next();
        const url = new URL(req.url || '/', 'http://localhost');
        return handleBrochureEnquiriesList(req, res, url, rootDir);
      });

      server.middlewares.use('/api/site-visit', async (req, res, next) => {
        if (req.method !== 'POST') return next();
        return handleSiteVisitPost(req, res, rootDir);
      });

      server.middlewares.use('/api/site-visits', async (req, res, next) => {
        if (req.method !== 'GET') return next();
        const url = new URL(req.url || '/', 'http://localhost');
        return handleSiteVisitsList(req, res, url, rootDir);
      });

      server.middlewares.use('/api/admin/site-visits', async (req, res, next) => {
        if (req.method !== 'GET') return next();
        const url = new URL(req.url || '/', 'http://localhost');
        return handleSiteVisitsList(req, res, url, rootDir);
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), devSiteVisitApiPlugin()],
});
