CREATE TABLE `seo_rank_days` (
	`id` bigint unsigned AUTO_INCREMENT NOT NULL,
	`day` varchar(10) NOT NULL,
	`row_key` varchar(40) NOT NULL,
	`query` varchar(200) NOT NULL,
	`path` varchar(255) NOT NULL,
	`lang` varchar(2) NOT NULL,
	`clicks` int NOT NULL,
	`impressions` int NOT NULL,
	`position` double NOT NULL,
	CONSTRAINT `seo_rank_days_id` PRIMARY KEY(`id`),
	CONSTRAINT `seo_rank_days_unique` UNIQUE(`day`,`row_key`)
);
--> statement-breakpoint
CREATE TABLE `seo_redirects` (
	`id` bigint unsigned AUTO_INCREMENT NOT NULL,
	`from_path` varchar(255) NOT NULL,
	`lang` varchar(3) NOT NULL,
	`to_path` varchar(255) NOT NULL,
	`code` int NOT NULL,
	`hits` int NOT NULL DEFAULT 0,
	`last_hit_at` datetime(3),
	`note` varchar(255),
	`created_at` datetime(3) NOT NULL,
	`created_by` varchar(191) NOT NULL,
	`updated_at` datetime(3) NOT NULL,
	`updated_by` varchar(191) NOT NULL,
	CONSTRAINT `seo_redirects_id` PRIMARY KEY(`id`),
	CONSTRAINT `seo_redirects_from_unique` UNIQUE(`from_path`,`lang`)
);
--> statement-breakpoint
CREATE TABLE `seo_reports` (
	`week` varchar(10) NOT NULL,
	`created_at` datetime(3) NOT NULL,
	`data` longtext NOT NULL,
	`emailed_to` longtext NOT NULL,
	`email_done` boolean NOT NULL DEFAULT false,
	CONSTRAINT `seo_reports_week` PRIMARY KEY(`week`)
);
--> statement-breakpoint
CREATE TABLE `seo_speed` (
	`path` varchar(255) NOT NULL,
	`lang` varchar(2) NOT NULL,
	`strategy` varchar(8) NOT NULL,
	`checked_at` datetime(3) NOT NULL,
	`score` int,
	`lab_lcp_ms` int,
	`lab_cls` double,
	`lab_tbt_ms` int,
	`lab_fcp_ms` int,
	`field_lcp_ms` int,
	`field_cls` double,
	`field_inp_ms` int,
	`field_source` varchar(8),
	`error` varchar(300),
	CONSTRAINT `seo_speed_path_lang_strategy_pk` PRIMARY KEY(`path`,`lang`,`strategy`)
);
--> statement-breakpoint
ALTER TABLE `seo_overrides` ADD `og_image` varchar(500);--> statement-breakpoint
ALTER TABLE `seo_overrides` ADD `locked` boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE `seo_overrides` ADD `noindex` boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE `seo_overrides` ADD `no_sitemap` boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE `seo_runs` ADD `links` longtext;--> statement-breakpoint
CREATE INDEX `seo_rank_days_query_idx` ON `seo_rank_days` (`query`,`day`);