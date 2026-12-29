CREATE TABLE `realty_buildings` (
	`id` bigint unsigned AUTO_INCREMENT NOT NULL,
	`app_id` varchar(36) NOT NULL,
	`project_id` bigint unsigned NOT NULL,
	`name` varchar(60) NOT NULL,
	`floors` int NOT NULL,
	`position` int NOT NULL,
	CONSTRAINT `realty_buildings_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `realty_lead_events` (
	`id` bigint unsigned AUTO_INCREMENT NOT NULL,
	`app_id` varchar(36) NOT NULL,
	`lead_id` bigint unsigned NOT NULL,
	`kind` varchar(12) NOT NULL,
	`by_user_id` varchar(36),
	`text` text,
	`data` longtext NOT NULL,
	`created_at` datetime(3) NOT NULL,
	CONSTRAINT `realty_lead_events_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `realty_leads` (
	`id` bigint unsigned AUTO_INCREMENT NOT NULL,
	`app_id` varchar(36) NOT NULL,
	`user_id` bigint unsigned,
	`name` varchar(120) NOT NULL,
	`phone` varchar(32),
	`source` varchar(12) NOT NULL,
	`stage` varchar(12) NOT NULL,
	`agent_id` varchar(36),
	`assigned_at` datetime(3),
	`unit_id` bigint unsigned,
	`next_at` datetime(3),
	`first_contact_at` datetime(3),
	`last_contact_at` datetime(3),
	`closed_at` datetime(3),
	`sample` boolean NOT NULL DEFAULT false,
	`data` longtext NOT NULL,
	`created_at` datetime(3) NOT NULL,
	`updated_at` datetime(3) NOT NULL,
	CONSTRAINT `realty_leads_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `realty_models` (
	`id` bigint unsigned AUTO_INCREMENT NOT NULL,
	`app_id` varchar(36) NOT NULL,
	`project_id` bigint unsigned NOT NULL,
	`name` varchar(60) NOT NULL,
	`position` int NOT NULL,
	`data` longtext NOT NULL,
	CONSTRAINT `realty_models_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `realty_projects` (
	`id` bigint unsigned AUTO_INCREMENT NOT NULL,
	`app_id` varchar(36) NOT NULL,
	`name` varchar(120) NOT NULL,
	`status` varchar(12) NOT NULL,
	`position` int NOT NULL,
	`sample` boolean NOT NULL DEFAULT false,
	`data` longtext NOT NULL,
	`created_at` datetime(3) NOT NULL,
	`updated_at` datetime(3) NOT NULL,
	CONSTRAINT `realty_projects_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `realty_settings` (
	`app_id` varchar(36) NOT NULL,
	`settings` longtext NOT NULL,
	`updated_at` datetime(3) NOT NULL,
	CONSTRAINT `realty_settings_app_id` PRIMARY KEY(`app_id`)
);
--> statement-breakpoint
CREATE TABLE `realty_units` (
	`id` bigint unsigned AUTO_INCREMENT NOT NULL,
	`app_id` varchar(36) NOT NULL,
	`project_id` bigint unsigned,
	`building_id` bigint unsigned,
	`model_id` bigint unsigned,
	`code` varchar(40) NOT NULL,
	`floor` int,
	`purpose` varchar(8) NOT NULL,
	`status` varchar(12) NOT NULL,
	`price_cents` bigint unsigned,
	`lead_id` bigint unsigned,
	`active` boolean NOT NULL,
	`position` int NOT NULL,
	`sample` boolean NOT NULL DEFAULT false,
	`data` longtext NOT NULL,
	`created_at` datetime(3) NOT NULL,
	`updated_at` datetime(3) NOT NULL,
	CONSTRAINT `realty_units_id` PRIMARY KEY(`id`),
	CONSTRAINT `realty_units_code_unique` UNIQUE(`app_id`,`project_id`,`code`)
);
--> statement-breakpoint
ALTER TABLE `realty_buildings` ADD CONSTRAINT `realty_buildings_app_id_apps_id_fk` FOREIGN KEY (`app_id`) REFERENCES `apps`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `realty_buildings` ADD CONSTRAINT `realty_buildings_project_id_realty_projects_id_fk` FOREIGN KEY (`project_id`) REFERENCES `realty_projects`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `realty_lead_events` ADD CONSTRAINT `realty_lead_events_app_id_apps_id_fk` FOREIGN KEY (`app_id`) REFERENCES `apps`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `realty_lead_events` ADD CONSTRAINT `realty_lead_events_lead_id_realty_leads_id_fk` FOREIGN KEY (`lead_id`) REFERENCES `realty_leads`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `realty_leads` ADD CONSTRAINT `realty_leads_app_id_apps_id_fk` FOREIGN KEY (`app_id`) REFERENCES `apps`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `realty_leads` ADD CONSTRAINT `realty_leads_user_id_hosted_users_id_fk` FOREIGN KEY (`user_id`) REFERENCES `hosted_users`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `realty_leads` ADD CONSTRAINT `realty_leads_agent_id_users_id_fk` FOREIGN KEY (`agent_id`) REFERENCES `users`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `realty_leads` ADD CONSTRAINT `realty_leads_unit_id_realty_units_id_fk` FOREIGN KEY (`unit_id`) REFERENCES `realty_units`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `realty_models` ADD CONSTRAINT `realty_models_app_id_apps_id_fk` FOREIGN KEY (`app_id`) REFERENCES `apps`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `realty_models` ADD CONSTRAINT `realty_models_project_id_realty_projects_id_fk` FOREIGN KEY (`project_id`) REFERENCES `realty_projects`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `realty_projects` ADD CONSTRAINT `realty_projects_app_id_apps_id_fk` FOREIGN KEY (`app_id`) REFERENCES `apps`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `realty_settings` ADD CONSTRAINT `realty_settings_app_id_apps_id_fk` FOREIGN KEY (`app_id`) REFERENCES `apps`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `realty_units` ADD CONSTRAINT `realty_units_app_id_apps_id_fk` FOREIGN KEY (`app_id`) REFERENCES `apps`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `realty_units` ADD CONSTRAINT `realty_units_project_id_realty_projects_id_fk` FOREIGN KEY (`project_id`) REFERENCES `realty_projects`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `realty_units` ADD CONSTRAINT `realty_units_building_id_realty_buildings_id_fk` FOREIGN KEY (`building_id`) REFERENCES `realty_buildings`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `realty_units` ADD CONSTRAINT `realty_units_model_id_realty_models_id_fk` FOREIGN KEY (`model_id`) REFERENCES `realty_models`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX `realty_buildings_project_idx` ON `realty_buildings` (`app_id`,`project_id`,`position`);--> statement-breakpoint
CREATE INDEX `realty_lead_events_lead_idx` ON `realty_lead_events` (`app_id`,`lead_id`,`id`);--> statement-breakpoint
CREATE INDEX `realty_leads_stage_idx` ON `realty_leads` (`app_id`,`stage`,`updated_at`);--> statement-breakpoint
CREATE INDEX `realty_leads_agent_idx` ON `realty_leads` (`app_id`,`agent_id`,`stage`);--> statement-breakpoint
CREATE INDEX `realty_leads_phone_idx` ON `realty_leads` (`app_id`,`phone`);--> statement-breakpoint
CREATE INDEX `realty_leads_next_idx` ON `realty_leads` (`app_id`,`next_at`);--> statement-breakpoint
CREATE INDEX `realty_models_project_idx` ON `realty_models` (`app_id`,`project_id`,`position`);--> statement-breakpoint
CREATE INDEX `realty_projects_app_idx` ON `realty_projects` (`app_id`,`position`);--> statement-breakpoint
CREATE INDEX `realty_units_status_idx` ON `realty_units` (`app_id`,`status`);--> statement-breakpoint
CREATE INDEX `realty_units_lead_idx` ON `realty_units` (`app_id`,`lead_id`);