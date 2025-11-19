CREATE TABLE `user_subscriptions` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`user_id` text NOT NULL,
	`cpf` text NOT NULL,
	`plan_type` text DEFAULT 'free' NOT NULL,
	`plan_expires_at` text NOT NULL,
	`is_admin` integer DEFAULT false,
	`max_campaigns` integer DEFAULT 1 NOT NULL,
	`max_clicks_per_month` integer DEFAULT 200 NOT NULL,
	`trial_ends_at` text,
	`stripe_customer_id` text,
	`stripe_subscription_id` text,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `user_subscriptions_user_id_unique` ON `user_subscriptions` (`user_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `user_subscriptions_cpf_unique` ON `user_subscriptions` (`cpf`);--> statement-breakpoint
CREATE UNIQUE INDEX `user_subscriptions_stripe_customer_id_unique` ON `user_subscriptions` (`stripe_customer_id`);