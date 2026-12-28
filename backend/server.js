import { createApp } from './app.js';
import { env } from './config/env.js';
import { prisma } from './config/prisma.js';
import { mailEnabled } from './services/mailService.js';

const server = createApp().listen(env.PORT, () => {
  console.log(`API listening on port ${env.PORT} (${env.NODE_ENV}). Email: ${mailEnabled ? 'on' : 'off (SMTP not complete)'}. Résumés: ${env.RESUME_STORAGE}.`);
});

const stop = () => server.close(async () => {
  await prisma.$disconnect();
  process.exit(0);
});
process.on('SIGTERM', stop);
process.on('SIGINT', stop);
