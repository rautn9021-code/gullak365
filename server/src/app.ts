import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import express from 'express';
import helmet from 'helmet';
import { config } from './config.js';
import { errorHandler } from './middleware/errors.js';
import { authRouter } from './routes/auth.js';
import { apiRouter } from './routes/entries.js';
import { communityRouter } from './routes/community.js';
import { extraRouter } from './routes/extra.js';

export const app = express();
app.set('trust proxy', config.trustProxy);
// html-to-image needs data: and blob: URLs.
app.use(helmet({ contentSecurityPolicy: { directives: { imgSrc: ["'self'", 'data:', 'blob:'], connectSrc: ["'self'", 'data:', 'blob:'], upgradeInsecureRequests: null } } }));
app.use(express.json({ limit: '10kb' }));
app.use('/api/auth', authRouter);
app.use('/api', apiRouter);
app.use('/api', extraRouter);
app.use('/api', communityRouter);
app.use('/api', (_req, res) => void res.status(404).json({ error: 'Not found' }));

const clientDist = fileURLToPath(new URL('../../client/dist', import.meta.url));
if (existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.get('/join/:code', (_req, res) => res.sendFile('index.html', { root: clientDist }));
}
app.use(errorHandler);
