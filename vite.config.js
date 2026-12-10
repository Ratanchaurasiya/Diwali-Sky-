import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { appendFile, mkdir, readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import {
  handleBrochureAccessGet,
  handleBrochureEnquiriesList,
  handleBrochureEnquiryPost,
  sendJsonResponse,
} from './server/brochureService.js';

function devSiteVisitApiPlugin() {
  const rootDir = process.cwd();
  const dataDir = join(rootDir, 'data');
  const enquiriesFile = join(dataDir, 'site-visits.jsonl');

  return {
    name: 'diwali-skyz-site-visit-api',
    configureServer(server) {
      server.middlewares.use('/brochure', (req, res) => {
        return sendJsonResponse(res, 403, {
          success: false,
          message: 'Direct access to brochure files is disabled. Please submit the brochure enquiry form.',
        });
      });

      server.middlewares.use('/private', (req, res) => {
        return sendJsonResponse(res, 403, {
          success: false,
          message: 'Direct access to protected assets is disabled.',
        });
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
        const chunks = [];
        req.on('data', (c) => chunks.push(c));
        req.on('end', async () => {
          try {
            const body = JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}');
            const digits = String(body.mobile || '').replace(/\D/g, '');
            const mobile = digits.length === 12 && digits.startsWith('91') ? digits.slice(2) : digits;
            if (!body.fullName || String(body.fullName).trim().length < 2 || !/^[6-9]\d{9}$/.test(mobile)) {
              res.writeHead(400, { 'Content-Type': 'application/json' });
              return res.end(JSON.stringify({ success: false, message: 'Invalid name or mobile number.' }));
            }
            const fingerprint = `${mobile}|${body.visitDate}|${body.visitTime}`;
            if (existsSync(enquiriesFile)) {
              const lines = (await readFile(enquiriesFile, 'utf8')).trim().split('\n').filter(Boolean);
              const cutoff = Date.now() - 24 * 60 * 60 * 1000;
              if (lines.some((l) => { const r = JSON.parse(l); return r.ts > cutoff && r.fingerprint === fingerprint; })) {
                res.writeHead(409, { 'Content-Type': 'application/json' });
                return res.end(JSON.stringify({
                  success: false,
                  message: 'A site visit request for this mobile number and slot was already submitted.',
                }));
              }
            }
            await mkdir(dataDir, { recursive: true });
            const referenceId = `DS-${Date.now().toString(36).toUpperCase()}`;
            await appendFile(
              enquiriesFile,
              `${JSON.stringify({ ...body, mobile: `+91${mobile}`, referenceId, fingerprint, ts: Date.now() })}\n`,
              'utf8'
            );
            res.writeHead(201, { 'Content-Type': 'application/json' });
            return res.end(JSON.stringify({ success: true, referenceId }));
          } catch (err) {
            res.writeHead(400, { 'Content-Type': 'application/json' });
            return res.end(JSON.stringify({ success: false, message: err.message }));
          }
        });
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), devSiteVisitApiPlugin()],
});
