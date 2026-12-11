CREATE TABLE `showroom_inquiries` (
	`id` bigint unsigned AUTO_INCREMENT NOT NULL,
	`app_id` varchar(36) NOT NULL,
	`vehicle_id` bigint unsigned,
	`user_id` bigint unsigned,
	`status` varchar(12) NOT NULL,
	`data` longtext NOT NULL,
	`created_at` datetime(3) NOT NULL,
	`updated_at` datetime(3) NOT NULL,
	CONSTRAINT `showroom_inquiries_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `showroom_rentals` (
	`id` bigint unsigned AUTO_INCREMENT NOT NULL,
	`app_id` varchar(36) NOT NULL,
	`vehicle_id` bigint unsigned NOT NULL,
	`user_id` bigint unsigned,
	`reference` varchar(16) NOT NULL,
	`status` varchar(20) NOT NULL,
	`pickup_date` varchar(10) NOT NULL,
	`return_date` varchar(10) NOT NULL,
	`hold_until` datetime(3),
	`sample` boolean NOT NULL DEFAULT false,
	`data` longtext NOT NULL,
	`created_at` datetime(3) NOT NULL,
	`updated_at` datetime(3) NOT NULL,
	CONSTRAINT `showroom_rentals_id` PRIMARY KEY(`id`),
	CONSTRAINT `showroom_rentals_reference_idx` UNIQUE(`app_id`,`reference`)
);
--> statement-breakpoint
CREATE TABLE `showroom_saved` (
	`app_id` varchar(36) NOT NULL,
	`user_id` bigint unsigned NOT NULL,
	`vehicle_id` bigint unsigned NOT NULL,
	`created_at` datetime(3) NOT NULL,
	CONSTRAINT `showroom_saved_app_id_user_id_vehicle_id_pk` PRIMARY KEY(`app_id`,`user_id`,`vehicle_id`)
);
--> statement-breakpoint
CREATE TABLE `showroom_sell_requests` (
	`id` bigint unsigned AUTO_INCREMENT NOT NULL,
	`app_id` varchar(36) NOT NULL,
	`user_id` bigint unsigned,
	`status` varchar(12) NOT NULL,
	`data` longtext NOT NULL,
	`created_at` datetime(3) NOT NULL,
	`updated_at` datetime(3) NOT NULL,
	CONSTRAINT `showroom_sell_requests_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `showroom_settings` (
	`app_id` varchar(36) NOT NULL,
	`settings` longtext NOT NULL,
	`updated_at` datetime(3) NOT NULL,
	CONSTRAINT `showroom_settings_app_id` PRIMARY KEY(`app_id`)
);
--> statement-breakpoint
CREATE TABLE `showroom_test_drives` (
	`id` bigint unsigned AUTO_INCREMENT NOT NULL,
	`app_id` varchar(36) NOT NULL,
	`vehicle_id` bigint unsigned NOT NULL,
	`user_id` bigint unsigned,
	`status` varchar(12) NOT NULL,
	`starts_at` datetime(3) NOT NULL,
	`data` longtext NOT NULL,
	`created_at` datetime(3) NOT NULL,
	`updated_at` datetime(3) NOT NULL,
	CONSTRAINT `showroom_test_drives_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `showroom_vehicles` (
	`id` bigint unsigned AUTO_INCREMENT NOT NULL,
	`app_id` varchar(36) NOT NULL,
	`listing` varchar(8) NOT NULL,
	`status` varchar(12) NOT NULL,
	`active` boolean NOT NULL,
	`featured` boolean NOT NULL DEFAULT false,
	`position` int NOT NULL,
	`sample` boolean NOT NULL DEFAULT false,
	`data` longtext NOT NULL,
	`created_at` datetime(3) NOT NULL,
	`updated_at` datetime(3) NOT NULL,
	CONSTRAINT `showroom_vehicles_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `showroom_inquiries` ADD CONSTRAINT `showroom_inquiries_app_id_apps_id_fk` FOREIGN KEY (`app_id`) REFERENCES `apps`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `showroom_inquiries` ADD CONSTRAINT `showroom_inquiries_user_id_hosted_users_id_fk` FOREIGN KEY (`user_id`) REFERENCES `hosted_users`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `showroom_rentals` ADD CONSTRAINT `showroom_rentals_app_id_apps_id_fk` FOREIGN KEY (`app_id`) REFERENCES `apps`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `showroom_rentals` ADD CONSTRAINT `showroom_rentals_user_id_hosted_users_id_fk` FOREIGN KEY (`user_id`) REFERENCES `hosted_users`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `showroom_saved` ADD CONSTRAINT `showroom_saved_app_id_apps_id_fk` FOREIGN KEY (`app_id`) REFERENCES `apps`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `showroom_saved` ADD CONSTRAINT `showroom_saved_user_id_hosted_users_id_fk` FOREIGN KEY (`user_id`) REFERENCES `hosted_users`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `showroom_saved` ADD CONSTRAINT `showroom_saved_vehicle_id_showroom_vehicles_id_fk` FOREIGN KEY (`vehicle_id`) REFERENCES `showroom_vehicles`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `showroom_sell_requests` ADD CONSTRAINT `showroom_sell_requests_app_id_apps_id_fk` FOREIGN KEY (`app_id`) REFERENCES `apps`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `showroom_sell_requests` ADD CONSTRAINT `showroom_sell_requests_user_id_hosted_users_id_fk` FOREIGN KEY (`user_id`) REFERENCES `hosted_users`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `showroom_settings` ADD CONSTRAINT `showroom_settings_app_id_apps_id_fk` FOREIGN KEY (`app_id`) REFERENCES `apps`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `showroom_test_drives` ADD CONSTRAINT `showroom_test_drives_app_id_apps_id_fk` FOREIGN KEY (`app_id`) REFERENCES `apps`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `showroom_test_drives` ADD CONSTRAINT `showroom_test_drives_user_id_hosted_users_id_fk` FOREIGN KEY (`user_id`) REFERENCES `hosted_users`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `showroom_vehicles` ADD CONSTRAINT `showroom_vehicles_app_id_apps_id_fk` FOREIGN KEY (`app_id`) REFERENCES `apps`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX `showroom_inquiries_app_idx` ON `showroom_inquiries` (`app_id`,`created_at`);--> statement-breakpoint
CREATE INDEX `showroom_inquiries_user_idx` ON `showroom_inquiries` (`app_id`,`user_id`);--> statement-breakpoint
CREATE INDEX `showroom_rentals_vehicle_idx` ON `showroom_rentals` (`app_id`,`vehicle_id`,`pickup_date`);--> statement-breakpoint
CREATE INDEX `showroom_rentals_user_idx` ON `showroom_rentals` (`app_id`,`user_id`,`created_at`);--> statement-breakpoint
CREATE INDEX `showroom_sell_requests_app_idx` ON `showroom_sell_requests` (`app_id`,`created_at`);--> statement-breakpoint
CREATE INDEX `showroom_sell_requests_user_idx` ON `showroom_sell_requests` (`app_id`,`user_id`);--> statement-breakpoint
CREATE INDEX `showroom_test_drives_vehicle_idx` ON `showroom_test_drives` (`app_id`,`vehicle_id`,`starts_at`);--> statement-breakpoint
CREATE INDEX `showroom_test_drives_user_idx` ON `showroom_test_drives` (`app_id`,`user_id`,`created_at`);--> statement-breakpoint
CREATE INDEX `showroom_vehicles_app_idx` ON `showroom_vehicles` (`app_id`,`position`);