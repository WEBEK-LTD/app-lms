CREATE TABLE `site_hits` (
	`id` varchar(36) NOT NULL,
	`visit_id` varchar(36) NOT NULL,
	`kind` varchar(6) NOT NULL,
	`at` datetime(3) NOT NULL,
	`day` varchar(10) NOT NULL,
	`hour` tinyint unsigned NOT NULL,
	`area` varchar(12) NOT NULL,
	`path` varchar(160) NOT NULL,
	`lang` varchar(2) NOT NULL,
	`name` varchar(20),
	`target` varchar(100),
	`missing` boolean NOT NULL,
	`seconds` int unsigned NOT NULL,
	`scroll` tinyint unsigned NOT NULL,
	`lcp` int unsigned,
	`inp` int unsigned,
	`cls` int unsigned,
	`ttfb` int unsigned,
	CONSTRAINT `site_hits_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `site_salts` (
	`day` varchar(10) NOT NULL,
	`salt` varchar(64) NOT NULL,
	CONSTRAINT `site_salts_day` PRIMARY KEY(`day`)
);
--> statement-breakpoint
CREATE TABLE `site_visits` (
	`id` varchar(36) NOT NULL,
	`visitor` varchar(24) NOT NULL,
	`area` varchar(12) NOT NULL,
	`started_at` datetime(3) NOT NULL,
	`last_at` datetime(3) NOT NULL,
	`day` varchar(10) NOT NULL,
	`hour` tinyint unsigned NOT NULL,
	`country` varchar(2),
	`region` varchar(80),
	`city` varchar(80),
	`channel` varchar(12) NOT NULL,
	`source` varchar(120) NOT NULL,
	`medium` varchar(60),
	`campaign` varchar(120),
	`content` varchar(120),
	`term` varchar(120),
	`referrer` varchar(120),
	`device` varchar(10) NOT NULL,
	`os` varchar(20) NOT NULL,
	`browser` varchar(30) NOT NULL,
	`language` varchar(3),
	`screen` varchar(16),
	`entry_path` varchar(160) NOT NULL,
	`exit_path` varchar(160) NOT NULL,
	`views` int unsigned NOT NULL,
	`seconds` int unsigned NOT NULL,
	`clicks` int unsigned NOT NULL,
	`signed_up` boolean NOT NULL,
	`signed_in` boolean NOT NULL,
	CONSTRAINT `site_visits_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `site_hits` ADD CONSTRAINT `site_hits_visit_id_site_visits_id_fk` FOREIGN KEY (`visit_id`) REFERENCES `site_visits`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX `site_hits_visit_idx` ON `site_hits` (`visit_id`,`at`);--> statement-breakpoint
CREATE INDEX `site_hits_day_idx` ON `site_hits` (`day`,`kind`,`path`);--> statement-breakpoint
CREATE INDEX `site_visits_day_idx` ON `site_visits` (`day`,`area`);--> statement-breakpoint
CREATE INDEX `site_visits_visitor_idx` ON `site_visits` (`visitor`,`last_at`);--> statement-breakpoint
CREATE INDEX `site_visits_last_idx` ON `site_visits` (`last_at`);