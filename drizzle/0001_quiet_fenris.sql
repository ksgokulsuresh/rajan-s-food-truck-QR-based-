CREATE TABLE `customer_profiles` (
	`id` text PRIMARY KEY NOT NULL,
	`customer` text NOT NULL,
	`session` text NOT NULL,
	`name` text NOT NULL,
	`mobile_encrypted` text NOT NULL,
	`mobile_last4` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `idx_profile_session` ON `customer_profiles` (`customer`,`session`);--> statement-breakpoint
CREATE TABLE `notification_jobs` (
	`id` text PRIMARY KEY NOT NULL,
	`event_key` text NOT NULL,
	`order_id` text NOT NULL,
	`outlet` text NOT NULL,
	`type` text NOT NULL,
	`channel` text DEFAULT 'WhatsApp' NOT NULL,
	`destination_encrypted` text NOT NULL,
	`destination_masked` text NOT NULL,
	`payload` text NOT NULL,
	`status` text NOT NULL,
	`attempts` integer DEFAULT 0 NOT NULL,
	`created_at` text NOT NULL,
	`sent_at` text,
	`delivered_at` text,
	`provider_id` text,
	`failure` text,
	`next_retry` text,
	`lease` text,
	`lease_at` text
);
--> statement-breakpoint
CREATE UNIQUE INDEX `idx_notification_event` ON `notification_jobs` (`event_key`);--> statement-breakpoint
CREATE INDEX `idx_notification_order` ON `notification_jobs` (`order_id`);--> statement-breakpoint
CREATE TABLE `provider_payments` (
	`order_id` text PRIMARY KEY NOT NULL,
	`provider_order_id` text,
	`status` text NOT NULL,
	`created_at` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `idx_provider_order` ON `provider_payments` (`provider_order_id`);--> statement-breakpoint
CREATE TABLE `token_assignments` (
	`order_id` text PRIMARY KEY NOT NULL,
	`scope` text NOT NULL,
	`period` text NOT NULL,
	`number` integer NOT NULL,
	`assigned_at` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `idx_token_assignment` ON `token_assignments` (`scope`,`period`,`number`);--> statement-breakpoint
CREATE TABLE `token_counters` (
	`scope` text NOT NULL,
	`period` text NOT NULL,
	`next` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `idx_token_counter` ON `token_counters` (`scope`,`period`);--> statement-breakpoint
ALTER TABLE `orders` ADD `mobile_encrypted` text;--> statement-breakpoint
ALTER TABLE `orders` ADD `mobile_last4` text;--> statement-breakpoint
ALTER TABLE `orders` ADD `token_number` text;--> statement-breakpoint
ALTER TABLE `orders` ADD `token_assigned_at` text;--> statement-breakpoint
ALTER TABLE `orders` ADD `payment_method` text;--> statement-breakpoint
ALTER TABLE `orders` ADD `payment_reference` text;--> statement-breakpoint
ALTER TABLE `orders` ADD `discount` real DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE `orders` ADD `cancellation` text;--> statement-breakpoint
ALTER TABLE `orders` ADD `refund` text;--> statement-breakpoint
ALTER TABLE `orders` ADD `prep_estimate` integer;--> statement-breakpoint
ALTER TABLE `orders` ADD `restaurant` text DEFAULT 'rajans' NOT NULL;