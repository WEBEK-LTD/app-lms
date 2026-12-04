CREATE TABLE `yalla_code_sites` (
	`code_id` varchar(36) NOT NULL,
	`product` varchar(16) NOT NULL,
	`site_url` varchar(512) NOT NULL,
	`bound_at` datetime(3) NOT NULL,
	CONSTRAINT `yalla_code_sites_code_id_product_site_url_pk` PRIMARY KEY(`code_id`,`product`,`site_url`)
);
--> statement-breakpoint
CREATE TABLE `yalla_downloads` (
	`id` varchar(36) NOT NULL,
	`client_id` varchar(36) NOT NULL,
	`user_id` varchar(36),
	`product` varchar(16) NOT NULL,
	`release_id` varchar(36) NOT NULL,
	`version` varchar(32) NOT NULL,
	`created_at` datetime(3) NOT NULL,
	CONSTRAINT `yalla_downloads_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `yalla_grants` (
	`id` varchar(36) NOT NULL,
	`token_hash` varchar(64) NOT NULL,
	`client_id` varchar(36) NOT NULL,
	`product` varchar(16) NOT NULL,
	`site_url` varchar(512) NOT NULL,
	`expires_at` datetime(3) NOT NULL,
	`used_at` datetime(3),
	`created_at` datetime(3) NOT NULL,
	CONSTRAINT `yalla_grants_id` PRIMARY KEY(`id`),
	CONSTRAINT `yalla_grants_token_unique` UNIQUE(`token_hash`)
);
--> statement-breakpoint
ALTER TABLE `yalla_code_sites` ADD CONSTRAINT `yalla_code_sites_code_id_yalla_codes_id_fk` FOREIGN KEY (`code_id`) REFERENCES `yalla_codes`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `yalla_downloads` ADD CONSTRAINT `yalla_downloads_client_id_clients_id_fk` FOREIGN KEY (`client_id`) REFERENCES `clients`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `yalla_grants` ADD CONSTRAINT `yalla_grants_client_id_clients_id_fk` FOREIGN KEY (`client_id`) REFERENCES `clients`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX `yalla_downloads_client_idx` ON `yalla_downloads` (`client_id`,`created_at`);--> statement-breakpoint
CREATE INDEX `yalla_grants_expires_idx` ON `yalla_grants` (`expires_at`);--> statement-breakpoint
-- 251 Backfill: the one site a code had counts for every product, as it did (one code, one website). Safe to run again.
INSERT IGNORE INTO `yalla_code_sites` (`code_id`, `product`, `site_url`, `bound_at`) SELECT `id`, 'yalla_lms', `site_url`, COALESCE(`site_bound_at`, `updated_at`) FROM `yalla_codes` WHERE `site_url` IS NOT NULL;--> statement-breakpoint
INSERT IGNORE INTO `yalla_code_sites` (`code_id`, `product`, `site_url`, `bound_at`) SELECT `id`, 'yalla_theme', `site_url`, COALESCE(`site_bound_at`, `updated_at`) FROM `yalla_codes` WHERE `site_url` IS NOT NULL;--> statement-breakpoint
INSERT IGNORE INTO `yalla_code_sites` (`code_id`, `product`, `site_url`, `bound_at`) SELECT `id`, 'yalla_exams', `site_url`, COALESCE(`site_bound_at`, `updated_at`) FROM `yalla_codes` WHERE `site_url` IS NOT NULL;
