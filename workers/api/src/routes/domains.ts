import { Hono } from 'hono';
import { and, desc, eq } from 'drizzle-orm';
import { z } from 'zod';
import { createDb } from '../db/client';
import { domainDnsRecords, domains, mailboxes } from '../db/schema';
import { buildDefaultDnsRecords, verifyDomainDnsRecords } from '../services/dns';
import type { AppVariables, Env } from '../types';

const DOMAIN_REGEX = /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,}$/;
const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const createDomainSchema = z.object({
  name: z
    .string()
    .trim()
    .toLowerCase()
    .regex(DOMAIN_REGEX, 'Please provide a valid domain name (e.g., example.com).'),
});

function isPgUniqueViolation(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false;
  const record = err as { code?: string; cause?: { code?: string } };
  return record.code === '23505' || record.cause?.code === '23505';
}

export const domainsRouter = new Hono<{
  Bindings: Env;
  Variables: AppVariables;
}>();

domainsRouter.get('/', async (c) => {
  const { uid } = c.get('auth');
  const db = createDb(c.env.DATABASE_URL);

  const userDomains = await db
    .select()
    .from(domains)
    .where(eq(domains.ownerId, uid))
    .orderBy(desc(domains.createdAt));

  return c.json({ domains: userDomains });
});

domainsRouter.post('/', async (c) => {
  const { uid } = c.get('auth');
  const body = await c.req.json().catch(() => null);
  const parsed = createDomainSchema.safeParse(body);

  if (!parsed.success) {
    return c.json(
      { error: parsed.error.issues[0]?.message ?? 'Invalid domain payload.' },
      400
    );
  }

  const db = createDb(c.env.DATABASE_URL);
  const verificationToken = `safemailo-verify-${crypto.randomUUID().replace(/-/g, '').slice(0, 16)}`;

  try {
    const [created] = await db
      .insert(domains)
      .values({
        ownerId: uid,
        name: parsed.data.name,
        verificationToken,
        status: 'pending',
        isVerified: false,
      })
      .returning();

    const dnsSeeds = buildDefaultDnsRecords(created.name, verificationToken, c.env);
    const createdDns = await db
      .insert(domainDnsRecords)
      .values(
        dnsSeeds.map((seed) => ({
          domainId: created.id,
          purpose: seed.purpose,
          recordType: seed.recordType,
          host: seed.host,
          value: seed.value,
          priority: seed.priority,
          isVerified: false,
        }))
      )
      .returning();

    return c.json({ domain: created, dnsRecords: createdDns }, 201);
  } catch (err) {
    if (isPgUniqueViolation(err)) {
      return c.json(
        { error: 'This domain is already connected to a SafeMailo account.' },
        409
      );
    }
    throw err;
  }
});

domainsRouter.get('/:id', async (c) => {
  const { uid } = c.get('auth');
  const id = c.req.param('id');
  if (!UUID_REGEX.test(id)) {
    return c.json({ error: 'Invalid domain ID.' }, 400);
  }

  const db = createDb(c.env.DATABASE_URL);
  const [domain] = await db
    .select()
    .from(domains)
    .where(and(eq(domains.id, id), eq(domains.ownerId, uid)));

  if (!domain) {
    return c.json({ error: 'Domain not found.' }, 404);
  }

  const [dnsRecords, domainMailboxes] = await Promise.all([
    db.select().from(domainDnsRecords).where(eq(domainDnsRecords.domainId, domain.id)),
    db
      .select()
      .from(mailboxes)
      .where(and(eq(mailboxes.domainId, domain.id), eq(mailboxes.ownerId, uid))),
  ]);

  return c.json({
    domain,
    dnsRecords,
    mailboxes: domainMailboxes,
    mailConfig: {
      smtpHost: c.env.MAIL_SMTP_HOST,
      mxHost: c.env.MAIL_MX_HOST,
    },
  });
});

async function ensureAndVerifyDomain(
  db: ReturnType<typeof createDb>,
  domain: typeof domains.$inferSelect,
  env: Env
) {
  let records = await db
    .select()
    .from(domainDnsRecords)
    .where(eq(domainDnsRecords.domainId, domain.id));

  if (records.length === 0) {
    const seeds = buildDefaultDnsRecords(domain.name, domain.verificationToken, env);
    records = await db
      .insert(domainDnsRecords)
      .values(
        seeds.map((seed) => ({
          domainId: domain.id,
          purpose: seed.purpose,
          recordType: seed.recordType,
          host: seed.host,
          value: seed.value,
          priority: seed.priority,
          isVerified: false,
        }))
      )
      .returning();
  }

  const checks = await verifyDomainDnsRecords(domain.name, records, env);
  const now = new Date();

  await Promise.all(
    checks.map((check) =>
      db
        .update(domainDnsRecords)
        .set({
          isVerified: check.verified,
          lastCheckedAt: now,
        })
        .where(eq(domainDnsRecords.id, check.recordId))
    )
  );

  const ownershipPassed = checks.some(
    (check) => check.purpose === 'verification' && check.verified
  );

  const [updatedDomain] = await db
    .update(domains)
    .set({
      isVerified: ownershipPassed,
      status: ownershipPassed ? 'verified' : 'pending',
      verifiedAt: ownershipPassed ? domain.verifiedAt ?? now : null,
      updatedAt: now,
    })
    .where(eq(domains.id, domain.id))
    .returning();

  const updatedRecords = await db
    .select()
    .from(domainDnsRecords)
    .where(eq(domainDnsRecords.domainId, domain.id));

  return {
    verified: ownershipPassed,
    domain: updatedDomain,
    dnsRecords: updatedRecords,
    checks,
  };
}

domainsRouter.post('/:id/verify', async (c) => {
  const { uid } = c.get('auth');
  const id = c.req.param('id');
  if (!UUID_REGEX.test(id)) {
    return c.json({ error: 'Invalid domain ID.' }, 400);
  }

  const db = createDb(c.env.DATABASE_URL);
  const [domain] = await db
    .select()
    .from(domains)
    .where(and(eq(domains.id, id), eq(domains.ownerId, uid)));

  if (!domain) {
    return c.json({ error: 'Domain not found.' }, 404);
  }

  const result = await ensureAndVerifyDomain(db, domain, c.env);
  return c.json(result);
});

domainsRouter.delete('/:id', async (c) => {
  const { uid } = c.get('auth');
  const id = c.req.param('id');
  if (!UUID_REGEX.test(id)) {
    return c.json({ error: 'Invalid domain ID.' }, 400);
  }

  const db = createDb(c.env.DATABASE_URL);
  const [deleted] = await db
    .delete(domains)
    .where(and(eq(domains.id, id), eq(domains.ownerId, uid)))
    .returning({ id: domains.id });

  if (!deleted) {
    return c.json({ error: 'Domain not found.' }, 404);
  }

  return c.json({ deleted: true, id: deleted.id });
});
