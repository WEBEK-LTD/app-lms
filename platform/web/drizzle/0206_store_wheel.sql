CREATE TABLE `store_wheel_spins` (
	`id` bigint unsigned AUTO_INCREMENT NOT NULL,
	`app_id` varchar(36) NOT NULL,
	`user_id` bigint unsigned NOT NULL,
	`turn` int NOT NULL,
	`slice_index` int NOT NULL,
	`prize` longtext NOT NULL,
	`coupon_id` bigint unsigned,
	`code` varchar(50),
	`expires_at` datetime(3),
	`created_at` datetime(3) NOT NULL,
	CONSTRAINT `store_wheel_spins_id` PRIMARY KEY(`id`),
	CONSTRAINT `store_wheel_spins_turn_unique` UNIQUE(`app_id`,`user_id`,`turn`)
);
--> statement-breakpoint
CREATE TABLE `store_wheels` (
	`app_id` varchar(36) NOT NULL,
	`enabled` boolean NOT NULL DEFAULT false,
	`slices` longtext NOT NULL,
	`frequency` varchar(8) NOT NULL,
	`code_days` int NOT NULL,
	`starts_on` varchar(10),
	`ends_on` varchar(10),
	`updated_at` datetime(3) NOT NULL,
	CONSTRAINT `store_wheels_app_id` PRIMARY KEY(`app_id`)
);
--> statement-breakpoint
ALTER TABLE `store_wheel_spins` ADD CONSTRAINT `store_wheel_spins_app_id_apps_id_fk` FOREIGN KEY (`app_id`) REFERENCES `apps`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `store_wheel_spins` ADD CONSTRAINT `store_wheel_spins_user_id_hosted_users_id_fk` FOREIGN KEY (`user_id`) REFERENCES `hosted_users`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `store_wheel_spins` ADD CONSTRAINT `store_wheel_spins_coupon_id_catalog_coupons_id_fk` FOREIGN KEY (`coupon_id`) REFERENCES `catalog_coupons`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `store_wheels` ADD CONSTRAINT `store_wheels_app_id_apps_id_fk` FOREIGN KEY (`app_id`) REFERENCES `apps`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX `store_wheel_spins_app_idx` ON `store_wheel_spins` (`app_id`,`id`);