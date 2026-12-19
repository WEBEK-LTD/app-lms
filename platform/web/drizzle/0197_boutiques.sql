ALTER TABLE `catalog_orders` ADD `vendor_parts` longtext;--> statement-breakpoint
ALTER TABLE `catalog_products` ADD `vendor_id` bigint unsigned;--> statement-breakpoint
ALTER TABLE `catalog_products` ADD CONSTRAINT `catalog_products_vendor_id_restaurants_id_fk` FOREIGN KEY (`vendor_id`) REFERENCES `restaurants`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX `catalog_products_vendor_idx` ON `catalog_products` (`app_id`,`vendor_id`);