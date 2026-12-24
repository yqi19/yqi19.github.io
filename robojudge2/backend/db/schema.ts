import {sqliteTable, text, integer, index} from 'drizzle-orm/sqlite-core'

export const reviews = sqliteTable('reviews', {
  submission: text('submission').primaryKey(),
  received: integer('received').notNull(),
  client: text('client').notNull(),
  reviewer: text('reviewer').notNull(),
  queue: text('queue').notNull(),
  clip: text('clip').notNull(),
  physical: integer('physical').notNull(),
  instruction: integer('instruction').notNull(),
  decision: text('decision').notNull(),
  payload: text('payload').notNull(),
}, table => [
  index('reviews_received').on(table.received,table.submission),
  index('reviews_client').on(table.client,table.clip,table.received),
  index('reviews_group').on(table.queue,table.clip,table.reviewer,table.received),
])

export const archived = sqliteTable("archived", {submission: text("submission").primaryKey(), revision: text("revision").notNull()})
