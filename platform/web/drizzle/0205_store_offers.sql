CREATE TABLE `store_offers` (
	`id` bigint unsigned AUTO_INCREMENT NOT NULL,
	`app_id` varchar(36) NOT NULL,
	`buy` int NOT NULL,
	`get_units` int NOT NULL,
	`percent` int NOT NULL,
	`scope` varchar(10) NOT NULL,
	`product_ids` longtext NOT NULL,
	`category_id` bigint unsigned,
	`starts_at` datetime(3),
	`ends_at` datetime(3),
	`active` boolean NOT NULL DEFAULT true,
	`created_at` datetime(3) NOT NULL,
	`updated_at` datetime(3) NOT NULL,
	CONSTRAINT `store_offers_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `catalog_orders` ADD `offers` longtext;--> statement-breakpoint
ALTER TABLE `store_offers` ADD CONSTRAINT `store_offers_app_id_apps_id_fk` FOREIGN KEY (`app_id`) REFERENCES `apps`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX `store_offers_app_idx` ON `store_offers` (`app_id`);