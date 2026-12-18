import { sql } from 'drizzle-orm';
import { check, integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const articleMetrics = sqliteTable('article_metrics', {
  articleSlug: text('article_slug').primaryKey(),
  visits: integer('visits').notNull(),
  syncedAt: integer('synced_at', { mode: 'timestamp_ms' }).notNull(),
}, (table) => [
  check('article_metrics_slug_not_empty', sql`length(${table.articleSlug}) > 0`),
  check('article_metrics_visits_valid', sql`typeof(${table.visits}) = 'integer' and ${table.visits} between 0 and 9007199254740991`),
  check('article_metrics_synced_at_valid', sql`typeof(${table.syncedAt}) = 'integer' and ${table.syncedAt} between 1 and 8640000000000000`),
]);

export const ownerSessions = sqliteTable('owner_sessions', {
  idHash: text('id_hash').primaryKey(),
  expiresAt: integer('expires_at').notNull(),
});

export const siteDocuments = sqliteTable('site_documents', {
  id: integer('id').primaryKey(),
  revision: integer('revision').notNull(),
  content: text('content').notNull(),
  updatedAt: integer('updated_at').notNull(),
});

export const siteAnalytics = sqliteTable('site_analytics', {
  id: integer('id').primaryKey(),
  visits: integer('visits').notNull(),
  events: integer('events').notNull(),
  fromDate: text('from_date').notNull(),
  untilDate: text('until_date').notNull(),
  syncedAt: integer('synced_at', { mode: 'timestamp_ms' }).notNull(),
});
