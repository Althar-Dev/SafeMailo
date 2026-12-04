import { createMiddleware } from 'hono/factory';
import { createRemoteJWKSet, jwtVerify } from 'jose';
import type { AppVariables, Env } from '../types';

const FIREBASE_JWKS = createRemoteJWKSet(
  new URL(
    'https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com'
  )
);

/**
 * Verifies a Firebase Auth ID Token on Cloudflare Workers and attaches `auth` to context.
 */
export const requireAuth = createMiddleware<{
  Bindings: Env;
  Variables: AppVariables;
}>(async (c, next) => {
  const authHeader = c.req.header('Authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return c.json({ error: 'Unauthorized: Missing bearer token.' }, 401);
  }

  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    return c.json({ error: 'Unauthorized: Empty bearer token.' }, 401);
  }

  const projectId = c.env.FIREBASE_PROJECT_ID;
  if (!projectId) {
    return c.json({ error: 'Server misconfiguration: FIREBASE_PROJECT_ID is missing.' }, 500);
  }

  try {
    const { payload } = await jwtVerify(token, FIREBASE_JWKS, {
      issuer: `https://securetoken.google.com/${projectId}`,
      audience: projectId,
    });

    if (typeof payload.sub !== 'string' || !payload.sub) {
      return c.json({ error: 'Unauthorized: Invalid token subject.' }, 401);
    }

    c.set('auth', {
      uid: payload.sub,
      email: typeof payload.email === 'string' ? payload.email : undefined,
    });

    await next();
  } catch {
    return c.json({ error: 'Unauthorized: Invalid or expired token.' }, 401);
  }
});
