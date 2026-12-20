CREATE TABLE `store_group_deals` (
	`id` bigint unsigned AUTO_INCREMENT NOT NULL,
	`app_id` varchar(36) NOT NULL,
	`product_id` bigint unsigned NOT NULL,
	`variant_id` bigint unsigned,
	`price_cents` bigint unsigned NOT NULL,
	`size` int NOT NULL,
	`hours` int NOT NULL,
	`starts_at` datetime(3),
	`ends_at` datetime(3),
	`active` boolean NOT NULL DEFAULT true,
	`created_at` datetime(3) NOT NULL,
	`updated_at` datetime(3) NOT NULL,
	CONSTRAINT `store_group_deals_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `store_group_members` (
	`id` bigint unsigned AUTO_INCREMENT NOT NULL,
	`app_id` varchar(36) NOT NULL,
	`group_id` bigint unsigned NOT NULL,
	`user_id` bigint unsigned NOT NULL,
	`quantity` int NOT NULL,
	`lang` varchar(8),
	`joined_at` datetime(3) NOT NULL,
	`outcome` varchar(16),
	`order_id` bigint unsigned,
	`place` longtext,
	CONSTRAINT `store_group_members_id` PRIMARY KEY(`id`),
	CONSTRAINT `store_group_members_unique` UNIQUE(`group_id`,`user_id`)
);
--> statement-breakpoint
CREATE TABLE `store_groups` (
	`id` bigint unsigned AUTO_INCREMENT NOT NULL,
	`app_id` varchar(36) NOT NULL,
	`deal_id` bigint unsigned NOT NULL,
	`product_id` bigint unsigned NOT NULL,
	`variant_id` bigint unsigned,
	`price_cents` bigint unsigned NOT NULL,
	`size` int NOT NULL,
	`status` varchar(8) NOT NULL,
	`started_at` datetime(3) NOT NULL,
	`ends_at` datetime(3) NOT NULL,
	`closed_at` datetime(3),
	`settled_at` datetime(3),
	CONSTRAINT `store_groups_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `catalog_orders` ADD `group_buy` longtext;--> statement-breakpoint
ALTER TABLE `store_group_deals` ADD CONSTRAINT `store_group_deals_app_id_apps_id_fk` FOREIGN KEY (`app_id`) REFERENCES `apps`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `store_group_members` ADD CONSTRAINT `store_group_members_app_id_apps_id_fk` FOREIGN KEY (`app_id`) REFERENCES `apps`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `store_group_members` ADD CONSTRAINT `store_group_members_group_id_store_groups_id_fk` FOREIGN KEY (`group_id`) REFERENCES `store_groups`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `store_group_members` ADD CONSTRAINT `store_group_members_user_id_hosted_users_id_fk` FOREIGN KEY (`user_id`) REFERENCES `hosted_users`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `store_group_members` ADD CONSTRAINT `store_group_members_order_id_catalog_orders_id_fk` FOREIGN KEY (`order_id`) REFERENCES `catalog_orders`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `store_groups` ADD CONSTRAINT `store_groups_app_id_apps_id_fk` FOREIGN KEY (`app_id`) REFERENCES `apps`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `store_groups` ADD CONSTRAINT `store_groups_deal_id_store_group_deals_id_fk` FOREIGN KEY (`deal_id`) REFERENCES `store_group_deals`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX `store_group_deals_app_idx` ON `store_group_deals` (`app_id`,`id`);--> statement-breakpoint
CREATE INDEX `store_group_deals_product_idx` ON `store_group_deals` (`app_id`,`product_id`);--> statement-breakpoint
CREATE INDEX `store_group_members_user_idx` ON `store_group_members` (`app_id`,`user_id`);--> statement-breakpoint
CREATE INDEX `store_groups_deal_idx` ON `store_groups` (`deal_id`,`status`);--> statement-breakpoint
CREATE INDEX `store_groups_app_idx` ON `store_groups` (`app_id`,`id`);--> statement-breakpoint
CREATE INDEX `store_groups_due_idx` ON `store_groups` (`status`,`ends_at`);