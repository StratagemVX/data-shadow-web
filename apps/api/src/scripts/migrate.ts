import { loadConfig } from '../config.js';
import { createDatabaseClient, runMigrations } from '../db.js';

async function main() {
  const config = loadConfig();
  const db = await createDatabaseClient(config.databaseUrl);
  try {
    await runMigrations(db);
    console.log(`Migrations applied successfully using ${db.driver}.`);
  } finally {
    await db.close();
  }
}

main().catch((err) => {
  console.error('Migration failed:', err);
  process.exit(1);
});
