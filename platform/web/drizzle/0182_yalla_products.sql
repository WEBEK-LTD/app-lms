CREATE TABLE `yalla_codes` (
	`id` varchar(36) NOT NULL,
	`client_id` varchar(36) NOT NULL,
	`code_hash` varchar(64) NOT NULL,
	`code_encrypted` text NOT NULL,
	`code_last4` varchar(4) NOT NULL,
	`site_url` varchar(512),
	`site_bound_at` datetime(3),
	`releases` longtext NOT NULL,
	`status` varchar(12) NOT NULL,
	`created_at` datetime(3) NOT NULL,
	`updated_at` datetime(3) NOT NULL,
	CONSTRAINT `yalla_codes_id` PRIMARY KEY(`id`),
	CONSTRAINT `yalla_codes_client_unique` UNIQUE(`client_id`),
	CONSTRAINT `yalla_codes_hash_unique` UNIQUE(`code_hash`)
);
--> statement-breakpoint
CREATE TABLE `yalla_entitlements` (
	`id` varchar(36) NOT NULL,
	`client_id` varchar(36) NOT NULL,
	`product` varchar(16) NOT NULL,
	`active_until` datetime(3) NOT NULL,
	`bought_as` varchar(8) NOT NULL,
	`source` varchar(12) NOT NULL,
	`renew` boolean NOT NULL,
	`last_payment_id` varchar(36),
	`granted_by` varchar(191),
	`reminded_for` datetime(3),
	`created_at` datetime(3) NOT NULL,
	`updated_at` datetime(3) NOT NULL,
	CONSTRAINT `yalla_entitlements_id` PRIMARY KEY(`id`),
	CONSTRAINT `yalla_entitlements_client_product_unique` UNIQUE(`client_id`,`product`)
);
--> statement-breakpoint
ALTER TABLE `plan_payments` MODIFY COLUMN `plan` varchar(16);--> statement-breakpoint
ALTER TABLE `plan_payments` ADD `yalla` longtext;--> statement-breakpoint
ALTER TABLE `yalla_codes` ADD CONSTRAINT `yalla_codes_client_id_clients_id_fk` FOREIGN KEY (`client_id`) REFERENCES `clients`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `yalla_entitlements` ADD CONSTRAINT `yalla_entitlements_client_id_clients_id_fk` FOREIGN KEY (`client_id`) REFERENCES `clients`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX `yalla_entitlements_until_idx` ON `yalla_entitlements` (`active_until`);