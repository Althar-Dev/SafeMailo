import { Hono } from 'hono';
import { and, desc, eq } from 'drizzle-orm';
import { z } from 'zod';
import { createDb } from '../db/client';
import { domains, mailboxes } from '../db/schema';
import type { AppVariables, Env } from '../types';

const LOCAL_PART_REGEX = /^[a-z0-9](?:[a-z0-9._-]{0,62}[a-z0-9])?$/;
const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const createMailboxSchema = z.object({
  domainId: z.string().regex(UUID_REGEX, 'Invalid domain ID.'),
  localPart: z
    .string()
    .trim()
    .toLowerCase()
    .regex(LOCAL_PART_REGEX, 'Invalid email prefix (use letters, numbers, ., _, or -).'),
  displayName: z.string().trim().max(100).optional(),
  isDefault: z.boolean().optional(),
});

export const mailboxesRouter = new Hono<{
  Bindings: Env;
  Variables: AppVariables;
}>();

mailboxesRouter.get('/', async (c) => {
  const { uid } = c.get('auth');
  const db = createDb(c.env.DATABASE_URL);

  const rows = await db
    .select({
      id: mailboxes.id,
      domainId: mailboxes.domainId,
      localPart: mailboxes.localPart,
      address: mailboxes.address,
      displayName: mailboxes.displayName,
      isDefault: mailboxes.isDefault,
      isActive: mailboxes.isActive,
      createdAt: mailboxes.createdAt,
      domainName: domains.name,
      domainVerified: domains.isVerified,
    })
    .from(mailboxes)
    .innerJoin(domains, eq(mailboxes.domainId, domains.id))
    .where(eq(mailboxes.ownerId, uid))
    .orderBy(desc(mailboxes.isDefault), desc(mailboxes.createdAt));

  return c.json({ mailboxes: rows });
});

mailboxesRouter.post('/', async (c) => {
  const { uid } = c.get('auth');
  const body = await c.req.json().catch(() => null);
  const parsed = createMailboxSchema.safeParse(body);

  if (!parsed.success) {
    return c.json(
      { error: parsed.error.issues[0]?.message ?? 'Invalid mailbox payload.' },
      400
    );
  }

  const db = createDb(c.env.DATABASE_URL);
  const [domain] = await db
    .select()
    .from(domains)
    .where(and(eq(domains.id, parsed.data.domainId), eq(domains.ownerId, uid)));

  if (!domain) {
    return c.json({ error: 'Domain not found.' }, 404);
  }

  const address = `${parsed.data.localPart}@${domain.name}`;
  const existingMailboxes = await db
    .select({ id: mailboxes.id })
    .from(mailboxes)
    .where(eq(mailboxes.ownerId, uid));

  const shouldBeDefault = parsed.data.isDefault ?? existingMailboxes.length === 0;

  if (shouldBeDefault) {
    await db
      .update(mailboxes)
      .set({ isDefault: false, updatedAt: new Date() })
      .where(eq(mailboxes.ownerId, uid));
  }

  try {
    const [created] = await db
      .insert(mailboxes)
      .values({
        ownerId: uid,
        domainId: domain.id,
        localPart: parsed.data.localPart,
        address,
        displayName: parsed.data.displayName || null,
        isDefault: shouldBeDefault,
        isActive: true,
      })
      .returning();

    return c.json({ mailbox: created }, 201);
  } catch (err) {
    const pgErr = err as { code?: string; cause?: { code?: string } };
    if (pgErr?.code === '23505' || pgErr?.cause?.code === '23505') {
      return c.json({ error: `Sender identity ${address} already exists.` }, 409);
    }
    throw err;
  }
});

mailboxesRouter.patch('/:id/default', async (c) => {
  const { uid } = c.get('auth');
  const id = c.req.param('id');
  if (!UUID_REGEX.test(id)) {
    return c.json({ error: 'Invalid mailbox ID.' }, 400);
  }

  const db = createDb(c.env.DATABASE_URL);
  const [target] = await db
    .select()
    .from(mailboxes)
    .where(and(eq(mailboxes.id, id), eq(mailboxes.ownerId, uid)));

  if (!target) {
    return c.json({ error: 'Mailbox not found.' }, 404);
  }

  const now = new Date();
  await db
    .update(mailboxes)
    .set({ isDefault: false, updatedAt: now })
    .where(eq(mailboxes.ownerId, uid));

  const [updated] = await db
    .update(mailboxes)
    .set({ isDefault: true, updatedAt: now })
    .where(and(eq(mailboxes.id, id), eq(mailboxes.ownerId, uid)))
    .returning();

  return c.json({ mailbox: updated });
});

mailboxesRouter.delete('/:id', async (c) => {
  const { uid } = c.get('auth');
  const id = c.req.param('id');
  if (!UUID_REGEX.test(id)) {
    return c.json({ error: 'Invalid mailbox ID.' }, 400);
  }

  const db = createDb(c.env.DATABASE_URL);
  const [deleted] = await db
    .delete(mailboxes)
    .where(and(eq(mailboxes.id, id), eq(mailboxes.ownerId, uid)))
    .returning({ id: mailboxes.id });

  if (!deleted) {
    return c.json({ error: 'Mailbox not found.' }, 404);
  }

  return c.json({ deleted: true, id: deleted.id });
});
