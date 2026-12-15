CREATE TABLE `seo_settings` (
	`section` varchar(32) NOT NULL,
	`value` longtext NOT NULL,
	`previous` longtext,
	`updated_at` datetime(3) NOT NULL,
	`updated_by` varchar(191) NOT NULL,
	CONSTRAINT `seo_settings_section` PRIMARY KEY(`section`)
);
--> statement-breakpoint
ALTER TABLE `seo_overrides` ADD `focus_keyword` varchar(120);