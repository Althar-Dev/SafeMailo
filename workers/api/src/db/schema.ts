import {
  pgTable,
  uuid,
  text,
  boolean,
  integer,
  timestamp,
  uniqueIndex,
  index,
} from 'drizzle-orm/pg-core';

export const domains = pgTable(
  'domains',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    ownerId: text('owner_id').notNull(),
    name: text('name').notNull(),
    verificationToken: text('verification_token').notNull(),
    status: text('status')
      .$type<'pending' | 'verified' | 'failed'>()
      .notNull()
      .default('pending'),
    isVerified: boolean('is_verified').notNull().default(false),
    verifiedAt: timestamp('verified_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex('domains_name_unique_idx').on(table.name),
    index('domains_owner_idx').on(table.ownerId),
  ]
);

export const domainDnsRecords = pgTable(
  'domain_dns_records',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    domainId: uuid('domain_id')
      .notNull()
      .references(() => domains.id, { onDelete: 'cascade' }),
    purpose: text('purpose')
      .$type<'verification' | 'mx' | 'spf' | 'dkim' | 'dmarc'>()
      .notNull(),
    recordType: text('record_type').$type<'TXT' | 'MX' | 'CNAME'>().notNull(),
    host: text('host').notNull(),
    value: text('value').notNull(),
    priority: integer('priority'),
    isVerified: boolean('is_verified').notNull().default(false),
    lastCheckedAt: timestamp('last_checked_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index('domain_dns_records_domain_idx').on(table.domainId)]
);

export const mailboxes = pgTable(
  'mailboxes',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    ownerId: text('owner_id').notNull(),
    domainId: uuid('domain_id')
      .notNull()
      .references(() => domains.id, { onDelete: 'cascade' }),
    localPart: text('local_part').notNull(),
    address: text('address').notNull(),
    displayName: text('display_name'),
    isDefault: boolean('is_default').notNull().default(false),
    isActive: boolean('is_active').notNull().default(true),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex('mailboxes_address_unique_idx').on(table.address),
    index('mailboxes_owner_idx').on(table.ownerId),
    index('mailboxes_domain_idx').on(table.domainId),
  ]
);

export type DomainRecord = typeof domains.$inferSelect;
export type DomainDnsRecord = typeof domainDnsRecords.$inferSelect;
export type MailboxRecord = typeof mailboxes.$inferSelect;
