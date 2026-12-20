CREATE TABLE `site_orders` (
	`id` bigint unsigned AUTO_INCREMENT NOT NULL,
	`app_id` varchar(36) NOT NULL,
	`woo_id` bigint unsigned NOT NULL,
	`number` varchar(40) NOT NULL,
	`status` varchar(40) NOT NULL,
	`status_label` varchar(80),
	`list_group` varchar(12),
	`currency` varchar(3) NOT NULL,
	`total_minor` bigint NOT NULL,
	`details` longtext NOT NULL,
	`payment_method` varchar(120),
	`via_app` boolean NOT NULL DEFAULT false,
	`edit_url` varchar(500),
	`placed_at` datetime(3) NOT NULL,
	`paid_at` datetime(3),
	`site_updated_at` datetime(3) NOT NULL,
	`created_at` datetime(3) NOT NULL,
	`updated_at` datetime(3) NOT NULL,
	`notified_at` datetime(3),
	CONSTRAINT `site_orders_id` PRIMARY KEY(`id`),
	CONSTRAINT `site_orders_woo_unique` UNIQUE(`app_id`,`woo_id`)
);
--> statement-breakpoint
ALTER TABLE `site_orders` ADD CONSTRAINT `site_orders_app_id_apps_id_fk` FOREIGN KEY (`app_id`) REFERENCES `apps`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX `site_orders_list_idx` ON `site_orders` (`app_id`,`list_group`,`placed_at`);