import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { requireAuth } from './middleware/auth';
import { domainsRouter } from './routes/domains';
import { mailboxesRouter } from './routes/mailboxes';
import type { AppVariables, Env } from './types';

const app = new Hono<{
  Bindings: Env;
  Variables: AppVariables;
}>();

function isAllowedOrigin(origin: string, patterns: string[]): boolean {
  if (patterns.length === 0) return true;
  return patterns.some((pattern) => {
    if (pattern === '*') return true;
    if (pattern.startsWith('https://*.') || pattern.startsWith('http://*.')) {
      const [proto, suffix] = pattern.split('*.');
      return origin.startsWith(proto) && origin.endsWith(`.${suffix}`);
    }
    return origin === pattern;
  });
}

app.use('*', async (c, next) => {
  const configured = (c.env.ALLOWED_ORIGINS ?? '')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

  const corsMiddleware = cors({
    origin: (origin) => {
      if (!origin) return '*';
      return isAllowedOrigin(origin, configured) ? origin : '';
    },
    allowMethods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
    allowHeaders: ['Content-Type', 'Authorization'],
    maxAge: 86400,
  });

  return corsMiddleware(c, next);
});

app.get('/health', (c) => {
  return c.json({
    service: 'safemailo-api',
    status: 'ok',
    timestamp: new Date().toISOString(),
  });
});

app.use('/v1/*', requireAuth);
app.route('/v1/domains', domainsRouter);
app.route('/v1/mailboxes', mailboxesRouter);

app.onError((err, c) => {
  console.error('Unhandled worker error:', err);
  return c.json({ error: 'Internal server error.' }, 500);
});

export default app;
