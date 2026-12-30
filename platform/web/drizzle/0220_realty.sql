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
CREATE TABLE `realty_contracts` (
	`id` bigint unsigned AUTO_INCREMENT NOT NULL,
	`app_id` varchar(36) NOT NULL,
	`number` varchar(20) NOT NULL,
	`lead_id` bigint unsigned,
	`unit_id` bigint unsigned,
	`agent_id` varchar(36),
	`status` varchar(12) NOT NULL,
	`price_cents` bigint unsigned NOT NULL,
	`down_cents` bigint unsigned NOT NULL,
	`starts_on` varchar(10) NOT NULL,
	`commission_cents` bigint unsigned NOT NULL,
	`commission_paid_at` datetime(3),
	`sent_at` datetime(3),
	`signed_at` datetime(3),
	`data` longtext NOT NULL,
	`created_at` datetime(3) NOT NULL,
	`updated_at` datetime(3) NOT NULL,
	CONSTRAINT `realty_contracts_id` PRIMARY KEY(`id`),
	CONSTRAINT `realty_contracts_number_unique` UNIQUE(`app_id`,`number`)
);
--> statement-breakpoint
CREATE TABLE `realty_instalments` (
	`id` bigint unsigned AUTO_INCREMENT NOT NULL,
	`app_id` varchar(36) NOT NULL,
	`contract_id` bigint unsigned NOT NULL,
	`seq` int NOT NULL,
	`due_on` varchar(10) NOT NULL,
	`amount_cents` bigint unsigned NOT NULL,
	`paid_at` datetime(3),
	CONSTRAINT `realty_instalments_id` PRIMARY KEY(`id`),
	CONSTRAINT `realty_instalments_seq_unique` UNIQUE(`contract_id`,`seq`)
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
CREATE TABLE `realty_saved` (
	`app_id` varchar(36) NOT NULL,
	`user_id` bigint unsigned NOT NULL,
	`unit_id` bigint unsigned NOT NULL,
	`created_at` datetime(3) NOT NULL,
	CONSTRAINT `realty_saved_app_id_user_id_unit_id_pk` PRIMARY KEY(`app_id`,`user_id`,`unit_id`)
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
CREATE TABLE `realty_viewings` (
	`id` bigint unsigned AUTO_INCREMENT NOT NULL,
	`app_id` varchar(36) NOT NULL,
	`lead_id` bigint unsigned NOT NULL,
	`user_id` bigint unsigned,
	`unit_id` bigint unsigned,
	`project_id` bigint unsigned,
	`at` datetime(3) NOT NULL,
	`status` varchar(12) NOT NULL,
	`what` varchar(255) NOT NULL,
	`note` text,
	`lang` varchar(8),
	`created_at` datetime(3) NOT NULL,
	`updated_at` datetime(3) NOT NULL,
	CONSTRAINT `realty_viewings_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `realty_buildings` ADD CONSTRAINT `realty_buildings_app_id_apps_id_fk` FOREIGN KEY (`app_id`) REFERENCES `apps`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `realty_buildings` ADD CONSTRAINT `realty_buildings_project_id_realty_projects_id_fk` FOREIGN KEY (`project_id`) REFERENCES `realty_projects`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `realty_contracts` ADD CONSTRAINT `realty_contracts_app_id_apps_id_fk` FOREIGN KEY (`app_id`) REFERENCES `apps`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `realty_contracts` ADD CONSTRAINT `realty_contracts_lead_id_realty_leads_id_fk` FOREIGN KEY (`lead_id`) REFERENCES `realty_leads`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `realty_contracts` ADD CONSTRAINT `realty_contracts_unit_id_realty_units_id_fk` FOREIGN KEY (`unit_id`) REFERENCES `realty_units`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `realty_contracts` ADD CONSTRAINT `realty_contracts_agent_id_users_id_fk` FOREIGN KEY (`agent_id`) REFERENCES `users`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `realty_instalments` ADD CONSTRAINT `realty_instalments_app_id_apps_id_fk` FOREIGN KEY (`app_id`) REFERENCES `apps`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `realty_instalments` ADD CONSTRAINT `realty_instalments_contract_id_realty_contracts_id_fk` FOREIGN KEY (`contract_id`) REFERENCES `realty_contracts`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `realty_lead_events` ADD CONSTRAINT `realty_lead_events_app_id_apps_id_fk` FOREIGN KEY (`app_id`) REFERENCES `apps`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `realty_lead_events` ADD CONSTRAINT `realty_lead_events_lead_id_realty_leads_id_fk` FOREIGN KEY (`lead_id`) REFERENCES `realty_leads`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `realty_leads` ADD CONSTRAINT `realty_leads_app_id_apps_id_fk` FOREIGN KEY (`app_id`) REFERENCES `apps`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `realty_leads` ADD CONSTRAINT `realty_leads_user_id_hosted_users_id_fk` FOREIGN KEY (`user_id`) REFERENCES `hosted_users`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `realty_leads` ADD CONSTRAINT `realty_leads_agent_id_users_id_fk` FOREIGN KEY (`agent_id`) REFERENCES `users`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `realty_leads` ADD CONSTRAINT `realty_leads_unit_id_realty_units_id_fk` FOREIGN KEY (`unit_id`) REFERENCES `realty_units`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `realty_models` ADD CONSTRAINT `realty_models_app_id_apps_id_fk` FOREIGN KEY (`app_id`) REFERENCES `apps`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `realty_models` ADD CONSTRAINT `realty_models_project_id_realty_projects_id_fk` FOREIGN KEY (`project_id`) REFERENCES `realty_projects`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `realty_projects` ADD CONSTRAINT `realty_projects_app_id_apps_id_fk` FOREIGN KEY (`app_id`) REFERENCES `apps`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `realty_saved` ADD CONSTRAINT `realty_saved_app_id_apps_id_fk` FOREIGN KEY (`app_id`) REFERENCES `apps`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `realty_saved` ADD CONSTRAINT `realty_saved_user_id_hosted_users_id_fk` FOREIGN KEY (`user_id`) REFERENCES `hosted_users`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `realty_saved` ADD CONSTRAINT `realty_saved_unit_id_realty_units_id_fk` FOREIGN KEY (`unit_id`) REFERENCES `realty_units`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `realty_settings` ADD CONSTRAINT `realty_settings_app_id_apps_id_fk` FOREIGN KEY (`app_id`) REFERENCES `apps`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `realty_units` ADD CONSTRAINT `realty_units_app_id_apps_id_fk` FOREIGN KEY (`app_id`) REFERENCES `apps`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `realty_units` ADD CONSTRAINT `realty_units_project_id_realty_projects_id_fk` FOREIGN KEY (`project_id`) REFERENCES `realty_projects`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `realty_units` ADD CONSTRAINT `realty_units_building_id_realty_buildings_id_fk` FOREIGN KEY (`building_id`) REFERENCES `realty_buildings`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `realty_units` ADD CONSTRAINT `realty_units_model_id_realty_models_id_fk` FOREIGN KEY (`model_id`) REFERENCES `realty_models`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `realty_viewings` ADD CONSTRAINT `realty_viewings_app_id_apps_id_fk` FOREIGN KEY (`app_id`) REFERENCES `apps`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `realty_viewings` ADD CONSTRAINT `realty_viewings_lead_id_realty_leads_id_fk` FOREIGN KEY (`lead_id`) REFERENCES `realty_leads`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `realty_viewings` ADD CONSTRAINT `realty_viewings_user_id_hosted_users_id_fk` FOREIGN KEY (`user_id`) REFERENCES `hosted_users`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `realty_viewings` ADD CONSTRAINT `realty_viewings_unit_id_realty_units_id_fk` FOREIGN KEY (`unit_id`) REFERENCES `realty_units`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `realty_viewings` ADD CONSTRAINT `realty_viewings_project_id_realty_projects_id_fk` FOREIGN KEY (`project_id`) REFERENCES `realty_projects`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX `realty_buildings_project_idx` ON `realty_buildings` (`app_id`,`project_id`,`position`);--> statement-breakpoint
CREATE INDEX `realty_contracts_status_idx` ON `realty_contracts` (`app_id`,`status`,`signed_at`);--> statement-breakpoint
CREATE INDEX `realty_instalments_due_idx` ON `realty_instalments` (`app_id`,`due_on`);--> statement-breakpoint
CREATE INDEX `realty_instalments_day_idx` ON `realty_instalments` (`due_on`);--> statement-breakpoint
CREATE INDEX `realty_lead_events_lead_idx` ON `realty_lead_events` (`app_id`,`lead_id`,`id`);--> statement-breakpoint
CREATE INDEX `realty_leads_stage_idx` ON `realty_leads` (`app_id`,`stage`,`updated_at`);--> statement-breakpoint
CREATE INDEX `realty_leads_agent_idx` ON `realty_leads` (`app_id`,`agent_id`,`stage`);--> statement-breakpoint
CREATE INDEX `realty_leads_phone_idx` ON `realty_leads` (`app_id`,`phone`);--> statement-breakpoint
CREATE INDEX `realty_leads_next_idx` ON `realty_leads` (`app_id`,`next_at`);--> statement-breakpoint
CREATE INDEX `realty_models_project_idx` ON `realty_models` (`app_id`,`project_id`,`position`);--> statement-breakpoint
CREATE INDEX `realty_projects_app_idx` ON `realty_projects` (`app_id`,`position`);--> statement-breakpoint
CREATE INDEX `realty_units_status_idx` ON `realty_units` (`app_id`,`status`);--> statement-breakpoint
CREATE INDEX `realty_units_lead_idx` ON `realty_units` (`app_id`,`lead_id`);--> statement-breakpoint
CREATE INDEX `realty_viewings_at_idx` ON `realty_viewings` (`app_id`,`at`);--> statement-breakpoint
CREATE INDEX `realty_viewings_user_idx` ON `realty_viewings` (`app_id`,`user_id`);