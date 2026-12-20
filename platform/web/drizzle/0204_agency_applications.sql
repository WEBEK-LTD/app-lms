CREATE TABLE `agency_applications` (
	`id` varchar(36) NOT NULL,
	`name` varchar(120) NOT NULL,
	`agency_name` varchar(120) NOT NULL,
	`email` varchar(191) NOT NULL,
	`phone` varchar(32) NOT NULL,
	`country` varchar(2) NOT NULL,
	`website` varchar(255),
	`clients` varchar(8) NOT NULL,
	`message` text NOT NULL,
	`lang` varchar(8) NOT NULL,
	`status` varchar(16) NOT NULL,
	`status_by` varchar(191),
	`status_at` datetime(3),
	`created_at` datetime(3) NOT NULL,
	CONSTRAINT `agency_applications_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE INDEX `agency_applications_status_idx` ON `agency_applications` (`status`,`created_at`);--> statement-breakpoint
CREATE INDEX `agency_applications_created_idx` ON `agency_applications` (`created_at`);