ALTER TABLE `catalog_orders` ADD `sale_deleted_at` datetime(3);--> statement-breakpoint
ALTER TABLE `plan_payments` ADD `deleted_at` datetime(3);--> statement-breakpoint
ALTER TABLE `plan_payments` ADD `deleted_by` varchar(191);