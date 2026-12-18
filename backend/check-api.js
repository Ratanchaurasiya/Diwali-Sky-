import { getAppConfig, loadEnvFile } from './config.js';
import { createErpConnector } from './erp-connector.js';
import { createMySQLStorage } from './storage-mysql.js';

loadEnvFile();
const config = getAppConfig();
const storage = createMySQLStorage(config);
const erp = createErpConnector(config, storage);

async function run() {
  console.log(`Checking project "${config.projectKey}" (${config.projectName})...`);
  const health = await storage.pingHealth();
  console.log('MySQL health:', JSON.stringify(health, null, 2));

  if (!health.connected) {
    process.exitCode = 1;
    return;
  }

  const projects = await storage.getProjectsSummary();
  console.log('Registered projects in shared DB:', JSON.stringify(projects, null, 2));

  const leadsResult = await storage.getLeads({ limit: 5, offset: 0 });
  console.log(
    `Recent leads for ${config.projectKey}: ${leadsResult.total} total (showing ${leadsResult.leads.length})`
  );

  if (config.portalApiToken) {
    const mockAuth = erp.authenticatePortalPull({
      headers: { authorization: `Bearer ${config.portalApiToken}` },
      query: { id: config.portalClientId },
      body: {},
    });
    console.log('Portal pull auth check:', JSON.stringify(mockAuth));
  } else {
    console.log('Portal pull auth check: PORTAL_API_TOKEN not set (skipping token check)');
  }
}

run()
  .catch((err) => {
    console.error('Check failed:', err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await storage.close();
  });
