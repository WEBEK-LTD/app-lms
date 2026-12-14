CREATE TABLE IF NOT EXISTS `seo_changes` (
	`id` bigint unsigned AUTO_INCREMENT NOT NULL,
	`run_id` varchar(36),
	`path` varchar(255) NOT NULL,
	`lang` varchar(2) NOT NULL,
	`field` varchar(12) NOT NULL,
	`before_value` varchar(500),
	`after_value` varchar(500),
	`before_text` varchar(500) NOT NULL,
	`after_text` varchar(500) NOT NULL,
	`reason` varchar(24) NOT NULL,
	`keyword` varchar(120),
	`created_at` datetime(3) NOT NULL,
	`created_by` varchar(191) NOT NULL,
	`undone_at` datetime(3),
	`undone_by` varchar(191),
	CONSTRAINT `seo_changes_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `seo_overrides` (
	`path` varchar(255) NOT NULL,
	`lang` varchar(2) NOT NULL,
	`title` varchar(255),
	`description` varchar(500),
	`og_title` varchar(255),
	`og_description` varchar(500),
	`source` varchar(8) NOT NULL,
	`updated_at` datetime(3) NOT NULL,
	`updated_by` varchar(191) NOT NULL,
	CONSTRAINT `seo_overrides_path_lang_pk` PRIMARY KEY(`path`,`lang`)
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `seo_runs` (
	`id` varchar(36) NOT NULL,
	`run_trigger` varchar(12) NOT NULL,
	`started_by` varchar(191) NOT NULL,
	`started_at` datetime(3) NOT NULL,
	`finished_at` datetime(3),
	`status` varchar(12) NOT NULL,
	`stage` varchar(12) NOT NULL,
	`summary` longtext NOT NULL,
	`facts` longtext,
	`audit` longtext,
	`keywords` longtext,
	`progress` longtext,
	CONSTRAINT `seo_runs_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE INDEX `seo_changes_created_idx` ON `seo_changes` (`created_at`);--> statement-breakpoint
CREATE INDEX `seo_changes_page_idx` ON `seo_changes` (`path`,`lang`,`field`);--> statement-breakpoint
CREATE INDEX `seo_runs_started_idx` ON `seo_runs` (`started_at`);