import { sqliteTable, integer, text } from 'drizzle-orm/sqlite-core';

// Add user_subscriptions table
export const userSubscriptions = sqliteTable('user_subscriptions', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  userId: text('user_id').notNull().unique(),
  cpf: text('cpf').notNull().unique(),
  planType: text('plan_type').notNull().default('free'),
  planExpiresAt: text('plan_expires_at').notNull(),
  isAdmin: integer('is_admin', { mode: 'boolean' }).default(false),
  maxCampaigns: integer('max_campaigns').notNull().default(1),
  maxClicksPerMonth: integer('max_clicks_per_month').notNull().default(200),
  trialEndsAt: text('trial_ends_at'),
  stripeCustomerId: text('stripe_customer_id').unique(),
  stripeSubscriptionId: text('stripe_subscription_id'),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
});