CREATE TABLE `store_live_reminders` (
	`id` bigint unsigned AUTO_INCREMENT NOT NULL,
	`app_id` varchar(36) NOT NULL,
	`live_id` bigint unsigned NOT NULL,
	`user_id` bigint unsigned NOT NULL,
	`created_at` datetime(3) NOT NULL,
	`notified_at` datetime(3),
	CONSTRAINT `store_live_reminders_id` PRIMARY KEY(`id`),
	CONSTRAINT `store_live_reminders_unique` UNIQUE(`live_id`,`user_id`)
);
--> statement-breakpoint
CREATE TABLE `store_lives` (
	`id` bigint unsigned AUTO_INCREMENT NOT NULL,
	`app_id` varchar(36) NOT NULL,
	`title` varchar(120) NOT NULL,
	`platform` varchar(10) NOT NULL,
	`video_url` varchar(500) NOT NULL,
	`video_id` varchar(64) NOT NULL,
	`starts_at` datetime(3) NOT NULL,
	`started_at` datetime(3),
	`ended_at` datetime(3),
	`cancelled_at` datetime(3),
	`product_ids` longtext NOT NULL,
	`pinned_product_id` bigint unsigned,
	`cover_media_id` varchar(36),
	`created_at` datetime(3) NOT NULL,
	`updated_at` datetime(3) NOT NULL,
	CONSTRAINT `store_lives_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `store_live_reminders` ADD CONSTRAINT `store_live_reminders_app_id_apps_id_fk` FOREIGN KEY (`app_id`) REFERENCES `apps`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `store_live_reminders` ADD CONSTRAINT `store_live_reminders_live_id_store_lives_id_fk` FOREIGN KEY (`live_id`) REFERENCES `store_lives`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `store_live_reminders` ADD CONSTRAINT `store_live_reminders_user_id_hosted_users_id_fk` FOREIGN KEY (`user_id`) REFERENCES `hosted_users`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `store_lives` ADD CONSTRAINT `store_lives_app_id_apps_id_fk` FOREIGN KEY (`app_id`) REFERENCES `apps`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX `store_live_reminders_app_idx` ON `store_live_reminders` (`app_id`,`live_id`);--> statement-breakpoint
CREATE INDEX `store_lives_app_idx` ON `store_lives` (`app_id`,`starts_at`);--> statement-breakpoint
CREATE INDEX `store_lives_starts_idx` ON `store_lives` (`starts_at`);--> statement-breakpoint
CREATE INDEX `store_lives_started_idx` ON `store_lives` (`started_at`);--> statement-breakpoint
CREATE INDEX `store_lives_cancelled_idx` ON `store_lives` (`cancelled_at`);