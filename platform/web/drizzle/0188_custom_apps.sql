CREATE TABLE `custom_app_assignments` (
	`id` varchar(36) NOT NULL,
	`custom_app_id` varchar(36) NOT NULL,
	`client_id` varchar(36) NOT NULL,
	`app_id` varchar(36),
	`scope` varchar(36) NOT NULL,
	`created_at` datetime(3) NOT NULL,
	`created_by` varchar(191) NOT NULL,
	CONSTRAINT `custom_app_assignments_id` PRIMARY KEY(`id`),
	CONSTRAINT `custom_app_assignments_scope_unique` UNIQUE(`client_id`,`scope`)
);
--> statement-breakpoint
CREATE TABLE `custom_apps` (
	`id` varchar(36) NOT NULL,
	`slug` varchar(64) NOT NULL,
	`name` varchar(120) NOT NULL,
	`site_name` varchar(160) NOT NULL,
	`site_url` varchar(500) NOT NULL,
	`status` varchar(16) NOT NULL DEFAULT 'active',
	`notes` text NOT NULL,
	`screenshots` longtext NOT NULL,
	`kit` longtext,
	`created_at` datetime(3) NOT NULL,
	`updated_at` datetime(3) NOT NULL,
	CONSTRAINT `custom_apps_id` PRIMARY KEY(`id`),
	CONSTRAINT `custom_apps_slug_unique` UNIQUE(`slug`)
);
--> statement-breakpoint
ALTER TABLE `builds` ADD `custom_app` varchar(64);--> statement-breakpoint
ALTER TABLE `custom_app_assignments` ADD CONSTRAINT `custom_app_assignments_custom_app_id_custom_apps_id_fk` FOREIGN KEY (`custom_app_id`) REFERENCES `custom_apps`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `custom_app_assignments` ADD CONSTRAINT `custom_app_assignments_client_id_clients_id_fk` FOREIGN KEY (`client_id`) REFERENCES `clients`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `custom_app_assignments` ADD CONSTRAINT `custom_app_assignments_app_id_apps_id_fk` FOREIGN KEY (`app_id`) REFERENCES `apps`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX `custom_app_assignments_app_idx` ON `custom_app_assignments` (`custom_app_id`);--> statement-breakpoint
INSERT IGNORE INTO `custom_apps` (`id`, `slug`, `name`, `site_name`, `site_url`, `status`, `notes`, `screenshots`, `kit`, `created_at`, `updated_at`) VALUES ('c0570a99-0b3d-4c0d-9e5f-bed0000000a1', 'bedo-pro', 'Bedo Pro', 'Australian Dental Academy', 'https://australiandentalacademy.com', 'active', 'The academy''s own app: ADC Part 1 and Part 2 courses, lessons, the exam centre and live classes, in English and Arabic. Connects to the academy''s WordPress site through the Yallapp plugin.', '["/custom-apps/bedo-pro/01-home.png","/custom-apps/bedo-pro/02-courses.png","/custom-apps/bedo-pro/03-exams.png"]', NULL, '2026-12-08 00:00:00.000', '2026-12-08 00:00:00.000');
