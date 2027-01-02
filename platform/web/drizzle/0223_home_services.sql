CREATE TABLE `hs_complaints` (
	`id` bigint unsigned AUTO_INCREMENT NOT NULL,
	`app_id` varchar(36) NOT NULL,
	`order_id` bigint unsigned NOT NULL,
	`user_id` bigint unsigned,
	`text` text NOT NULL,
	`photos` longtext NOT NULL,
	`status` varchar(12) NOT NULL,
	`reply` text,
	`created_at` datetime(3) NOT NULL,
	`updated_at` datetime(3) NOT NULL,
	CONSTRAINT `hs_complaints_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `hs_messages` (
	`id` bigint unsigned AUTO_INCREMENT NOT NULL,
	`app_id` varchar(36) NOT NULL,
	`order_id` bigint unsigned NOT NULL,
	`sender` varchar(8) NOT NULL,
	`text` text NOT NULL,
	`at` datetime(3) NOT NULL,
	CONSTRAINT `hs_messages_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `hs_money` (
	`id` bigint unsigned AUTO_INCREMENT NOT NULL,
	`app_id` varchar(36) NOT NULL,
	`pro_id` bigint unsigned NOT NULL,
	`order_id` bigint unsigned,
	`kind` varchar(8) NOT NULL,
	`cents` bigint NOT NULL,
	`note` varchar(200),
	`at` datetime(3) NOT NULL,
	CONSTRAINT `hs_money_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `hs_offers` (
	`id` bigint unsigned AUTO_INCREMENT NOT NULL,
	`app_id` varchar(36) NOT NULL,
	`order_id` bigint unsigned NOT NULL,
	`pro_id` bigint unsigned NOT NULL,
	`cents` bigint NOT NULL,
	`minutes` int NOT NULL,
	`warranty_days` int NOT NULL,
	`note` varchar(500),
	`status` varchar(12) NOT NULL,
	`created_at` datetime(3) NOT NULL,
	`updated_at` datetime(3) NOT NULL,
	CONSTRAINT `hs_offers_id` PRIMARY KEY(`id`),
	CONSTRAINT `hs_offers_pro_unique` UNIQUE(`order_id`,`pro_id`)
);
--> statement-breakpoint
CREATE TABLE `hs_orders` (
	`id` bigint unsigned AUTO_INCREMENT NOT NULL,
	`app_id` varchar(36) NOT NULL,
	`user_id` bigint unsigned,
	`service_id` bigint unsigned NOT NULL,
	`status` varchar(12) NOT NULL,
	`pro_id` bigint unsigned,
	`at` datetime(3),
	`lat` double NOT NULL,
	`lng` double NOT NULL,
	`expires_at` datetime(3) NOT NULL,
	`cents` bigint,
	`payment` varchar(8) NOT NULL,
	`paid_at` datetime(3),
	`done_at` datetime(3),
	`warranty_until` datetime(3),
	`warranty_of` bigint unsigned,
	`stars` tinyint,
	`sample` boolean NOT NULL DEFAULT false,
	`data` longtext NOT NULL,
	`created_at` datetime(3) NOT NULL,
	`updated_at` datetime(3) NOT NULL,
	CONSTRAINT `hs_orders_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `hs_pro_services` (
	`pro_id` bigint unsigned NOT NULL,
	`service_id` bigint unsigned NOT NULL,
	`app_id` varchar(36) NOT NULL,
	CONSTRAINT `hs_pro_services_pro_id_service_id_pk` PRIMARY KEY(`pro_id`,`service_id`)
);
--> statement-breakpoint
CREATE TABLE `hs_pros` (
	`id` bigint unsigned AUTO_INCREMENT NOT NULL,
	`app_id` varchar(36) NOT NULL,
	`user_id` bigint unsigned,
	`name` varchar(120) NOT NULL,
	`phone` varchar(20),
	`status` varchar(12) NOT NULL,
	`online` boolean NOT NULL,
	`lat` double NOT NULL,
	`lng` double NOT NULL,
	`radius_km` double NOT NULL,
	`live_lat` double,
	`live_lng` double,
	`live_at` datetime(3),
	`stars_sum` int NOT NULL DEFAULT 0,
	`stars_count` int NOT NULL DEFAULT 0,
	`jobs` int NOT NULL DEFAULT 0,
	`sample` boolean NOT NULL DEFAULT false,
	`data` longtext NOT NULL,
	`created_at` datetime(3) NOT NULL,
	CONSTRAINT `hs_pros_id` PRIMARY KEY(`id`),
	CONSTRAINT `hs_pros_phone_unique` UNIQUE(`app_id`,`phone`)
);
--> statement-breakpoint
CREATE TABLE `hs_services` (
	`id` bigint unsigned AUTO_INCREMENT NOT NULL,
	`app_id` varchar(36) NOT NULL,
	`active` boolean NOT NULL,
	`position` int NOT NULL,
	`sample` boolean NOT NULL DEFAULT false,
	`data` longtext NOT NULL,
	CONSTRAINT `hs_services_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `hs_settings` (
	`app_id` varchar(36) NOT NULL,
	`settings` longtext NOT NULL,
	`updated_at` datetime(3) NOT NULL,
	CONSTRAINT `hs_settings_app_id` PRIMARY KEY(`app_id`)
);
--> statement-breakpoint
ALTER TABLE `hs_complaints` ADD CONSTRAINT `hs_complaints_app_id_apps_id_fk` FOREIGN KEY (`app_id`) REFERENCES `apps`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `hs_complaints` ADD CONSTRAINT `hs_complaints_order_id_hs_orders_id_fk` FOREIGN KEY (`order_id`) REFERENCES `hs_orders`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `hs_complaints` ADD CONSTRAINT `hs_complaints_user_id_hosted_users_id_fk` FOREIGN KEY (`user_id`) REFERENCES `hosted_users`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `hs_messages` ADD CONSTRAINT `hs_messages_app_id_apps_id_fk` FOREIGN KEY (`app_id`) REFERENCES `apps`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `hs_messages` ADD CONSTRAINT `hs_messages_order_id_hs_orders_id_fk` FOREIGN KEY (`order_id`) REFERENCES `hs_orders`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `hs_money` ADD CONSTRAINT `hs_money_app_id_apps_id_fk` FOREIGN KEY (`app_id`) REFERENCES `apps`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `hs_money` ADD CONSTRAINT `hs_money_pro_id_hs_pros_id_fk` FOREIGN KEY (`pro_id`) REFERENCES `hs_pros`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `hs_money` ADD CONSTRAINT `hs_money_order_id_hs_orders_id_fk` FOREIGN KEY (`order_id`) REFERENCES `hs_orders`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `hs_offers` ADD CONSTRAINT `hs_offers_app_id_apps_id_fk` FOREIGN KEY (`app_id`) REFERENCES `apps`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `hs_offers` ADD CONSTRAINT `hs_offers_order_id_hs_orders_id_fk` FOREIGN KEY (`order_id`) REFERENCES `hs_orders`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `hs_offers` ADD CONSTRAINT `hs_offers_pro_id_hs_pros_id_fk` FOREIGN KEY (`pro_id`) REFERENCES `hs_pros`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `hs_orders` ADD CONSTRAINT `hs_orders_app_id_apps_id_fk` FOREIGN KEY (`app_id`) REFERENCES `apps`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `hs_orders` ADD CONSTRAINT `hs_orders_user_id_hosted_users_id_fk` FOREIGN KEY (`user_id`) REFERENCES `hosted_users`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `hs_orders` ADD CONSTRAINT `hs_orders_service_id_hs_services_id_fk` FOREIGN KEY (`service_id`) REFERENCES `hs_services`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `hs_orders` ADD CONSTRAINT `hs_orders_pro_id_hs_pros_id_fk` FOREIGN KEY (`pro_id`) REFERENCES `hs_pros`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `hs_pro_services` ADD CONSTRAINT `hs_pro_services_pro_id_hs_pros_id_fk` FOREIGN KEY (`pro_id`) REFERENCES `hs_pros`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `hs_pro_services` ADD CONSTRAINT `hs_pro_services_service_id_hs_services_id_fk` FOREIGN KEY (`service_id`) REFERENCES `hs_services`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `hs_pro_services` ADD CONSTRAINT `hs_pro_services_app_id_apps_id_fk` FOREIGN KEY (`app_id`) REFERENCES `apps`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `hs_pros` ADD CONSTRAINT `hs_pros_app_id_apps_id_fk` FOREIGN KEY (`app_id`) REFERENCES `apps`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `hs_pros` ADD CONSTRAINT `hs_pros_user_id_hosted_users_id_fk` FOREIGN KEY (`user_id`) REFERENCES `hosted_users`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `hs_services` ADD CONSTRAINT `hs_services_app_id_apps_id_fk` FOREIGN KEY (`app_id`) REFERENCES `apps`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `hs_settings` ADD CONSTRAINT `hs_settings_app_id_apps_id_fk` FOREIGN KEY (`app_id`) REFERENCES `apps`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX `hs_complaints_status_idx` ON `hs_complaints` (`app_id`,`status`,`id`);--> statement-breakpoint
CREATE INDEX `hs_messages_order_idx` ON `hs_messages` (`app_id`,`order_id`,`id`);--> statement-breakpoint
CREATE INDEX `hs_money_pro_idx` ON `hs_money` (`app_id`,`pro_id`,`id`);--> statement-breakpoint
CREATE INDEX `hs_offers_app_idx` ON `hs_offers` (`app_id`,`order_id`);--> statement-breakpoint
CREATE INDEX `hs_orders_user_idx` ON `hs_orders` (`app_id`,`user_id`,`id`);--> statement-breakpoint
CREATE INDEX `hs_orders_pro_idx` ON `hs_orders` (`app_id`,`pro_id`,`id`);--> statement-breakpoint
CREATE INDEX `hs_orders_status_idx` ON `hs_orders` (`app_id`,`status`,`id`);--> statement-breakpoint
CREATE INDEX `hs_orders_expires_idx` ON `hs_orders` (`status`,`expires_at`);--> statement-breakpoint
CREATE INDEX `hs_pro_services_app_idx` ON `hs_pro_services` (`app_id`);--> statement-breakpoint
CREATE INDEX `hs_pros_status_idx` ON `hs_pros` (`app_id`,`status`,`online`);--> statement-breakpoint
CREATE INDEX `hs_pros_user_idx` ON `hs_pros` (`app_id`,`user_id`);--> statement-breakpoint
CREATE INDEX `hs_services_app_idx` ON `hs_services` (`app_id`,`position`);