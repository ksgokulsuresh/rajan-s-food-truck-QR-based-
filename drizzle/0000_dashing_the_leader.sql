CREATE TABLE `audit` (
	`id` text PRIMARY KEY NOT NULL,
	`actor` text NOT NULL,
	`outlet` text,
	`action` text NOT NULL,
	`target` text NOT NULL,
	`data` text NOT NULL,
	`created_at` text NOT NULL
);
--> statement-breakpoint
CREATE INDEX `idx_audit_created` ON `audit` (`created_at`);--> statement-breakpoint
CREATE TABLE `feedback` (
	`order_id` text PRIMARY KEY NOT NULL,
	`outlet` text NOT NULL,
	`customer` text NOT NULL,
	`ratings` text NOT NULL,
	`comments` text NOT NULL,
	`created_at` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `menu_overrides` (
	`id` text PRIMARY KEY NOT NULL,
	`outlet` text NOT NULL,
	`item` text NOT NULL,
	`data` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `idx_menu_outlet_item` ON `menu_overrides` (`outlet`,`item`);--> statement-breakpoint
CREATE TABLE `notifications` (
	`id` text PRIMARY KEY NOT NULL,
	`customer` text NOT NULL,
	`order_id` text NOT NULL,
	`type` text NOT NULL,
	`created_at` text NOT NULL
);
--> statement-breakpoint
CREATE INDEX `idx_notifications_customer` ON `notifications` (`customer`);--> statement-breakpoint
CREATE TABLE `orders` (
	`id` text PRIMARY KEY NOT NULL,
	`number` text NOT NULL,
	`customer` text NOT NULL,
	`outlet` text NOT NULL,
	`outlet_name` text NOT NULL,
	`mode` text NOT NULL,
	`session` text,
	`table_name` text,
	`name` text NOT NULL,
	`items` text NOT NULL,
	`subtotal` real NOT NULL,
	`tax` real NOT NULL,
	`service` real NOT NULL,
	`total` real NOT NULL,
	`status` text NOT NULL,
	`payment` text NOT NULL,
	`pickup_code` text NOT NULL,
	`idempotency` text NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL,
	`accepted_at` text,
	`preparing_at` text,
	`ready_at` text,
	`completed_at` text,
	`paid_at` text
);
--> statement-breakpoint
CREATE UNIQUE INDEX `idx_orders_idempotency` ON `orders` (`customer`,`idempotency`);--> statement-breakpoint
CREATE INDEX `idx_orders_outlet_created` ON `orders` (`outlet`,`created_at`);--> statement-breakpoint
CREATE INDEX `idx_orders_customer` ON `orders` (`customer`);--> statement-breakpoint
CREATE TABLE `outlet_config` (
	`id` text PRIMARY KEY NOT NULL,
	`data` text NOT NULL,
	`revision` integer DEFAULT 1 NOT NULL
);
--> statement-breakpoint
CREATE TABLE `payments` (
	`id` text PRIMARY KEY NOT NULL,
	`order_id` text NOT NULL,
	`amount` real NOT NULL,
	`method` text NOT NULL,
	`verified_by` text NOT NULL,
	`created_at` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `idx_payment_order` ON `payments` (`order_id`);--> statement-breakpoint
CREATE TABLE `pos_jobs` (
	`id` text PRIMARY KEY NOT NULL,
	`order_id` text NOT NULL,
	`outlet` text NOT NULL,
	`status` text NOT NULL,
	`attempts` integer DEFAULT 0 NOT NULL,
	`external_id` text,
	`error` text,
	`created_at` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `idx_pos_order` ON `pos_jobs` (`order_id`);--> statement-breakpoint
CREATE TABLE `qrs` (
	`token` text PRIMARY KEY NOT NULL,
	`outlet` text NOT NULL,
	`mode` text NOT NULL,
	`table_name` text,
	`area` text DEFAULT 'Main floor' NOT NULL,
	`status` text DEFAULT 'Active' NOT NULL,
	`created_at` text NOT NULL
);
--> statement-breakpoint
CREATE INDEX `idx_qrs_outlet` ON `qrs` (`outlet`);--> statement-breakpoint
CREATE TABLE `rate_limits` (
	`id` text PRIMARY KEY NOT NULL,
	`count` integer NOT NULL,
	`expires_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `service_requests` (
	`id` text PRIMARY KEY NOT NULL,
	`session` text NOT NULL,
	`outlet` text NOT NULL,
	`table_name` text NOT NULL,
	`type` text NOT NULL,
	`notes` text NOT NULL,
	`status` text NOT NULL,
	`assigned_to` text,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `idx_active_request` ON `service_requests` (`session`,`type`) WHERE "service_requests"."status" != 'Completed';--> statement-breakpoint
CREATE TABLE `session_members` (
	`id` text PRIMARY KEY NOT NULL,
	`session` text NOT NULL,
	`customer` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `idx_session_customer` ON `session_members` (`session`,`customer`);--> statement-breakpoint
CREATE TABLE `sessions` (
	`id` text PRIMARY KEY NOT NULL,
	`qr` text NOT NULL,
	`outlet` text NOT NULL,
	`table_name` text NOT NULL,
	`status` text NOT NULL,
	`created_at` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `idx_active_session_qr` ON `sessions` (`qr`) WHERE "sessions"."status" != 'Closed';--> statement-breakpoint
CREATE TABLE `settings` (
	`id` text PRIMARY KEY NOT NULL,
	`data` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `staff` (
	`email` text PRIMARY KEY NOT NULL,
	`role` text NOT NULL,
	`outlets` text NOT NULL,
	`permissions` text DEFAULT '[]' NOT NULL,
	`enabled` integer DEFAULT 1 NOT NULL
);
