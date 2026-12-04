import { loadConfig } from '../config.js';
import { createDatabaseClient, runMigrations } from '../db.js';
import { seedDatabase } from '../seed.js';

async function main() {
  const config = loadConfig();
  const db = await createDatabaseClient(config.databaseUrl);
  try {
    await runMigrations(db);
    await seedDatabase(db);
    console.log(`Database seeded successfully using ${db.driver}.`);
  } finally {
    await db.close();
  }
}

main().catch((err) => {
  console.error('Seeding failed:', err);
  process.exit(1);
});
