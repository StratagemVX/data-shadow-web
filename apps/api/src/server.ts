import { buildApp } from './app.js';

async function start() {
  const { app, config } = await buildApp({ logger: true });

  const shutdown = async () => {
    await app.close();
    process.exit(0);
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);

  try {
    await app.listen({ host: config.host, port: config.port });
    console.log(`DataShadow API listening on http://${config.host}:${config.port}`);
  } catch (err) {
    app.log.error(err);
    process.exit(1);
  }
}

start();
