CREATE TABLE `custom_app_looks` (
	`app_id` varchar(36) NOT NULL,
	`custom_app_id` varchar(36) NOT NULL,
	`values` longtext NOT NULL,
	`updated_at` datetime(3) NOT NULL,
	`updated_by` varchar(191) NOT NULL,
	CONSTRAINT `custom_app_looks_app_id` PRIMARY KEY(`app_id`)
);
--> statement-breakpoint
ALTER TABLE `custom_app_looks` ADD CONSTRAINT `custom_app_looks_app_id_apps_id_fk` FOREIGN KEY (`app_id`) REFERENCES `apps`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `custom_app_looks` ADD CONSTRAINT `custom_app_looks_custom_app_id_custom_apps_id_fk` FOREIGN KEY (`custom_app_id`) REFERENCES `custom_apps`(`id`) ON DELETE cascade ON UPDATE no action;