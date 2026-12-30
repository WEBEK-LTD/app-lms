CREATE TABLE `file_requests` (
	`id` varchar(36) NOT NULL,
	`client_id` varchar(36) NOT NULL,
	`app_id` varchar(36) NOT NULL,
	`variant` varchar(8) NOT NULL,
	`kind` varchar(16) NOT NULL,
	`status` varchar(12) NOT NULL,
	`open_key` varchar(80),
	`note` text,
	`asked_by` varchar(191) NOT NULL,
	`asked_name` varchar(120) NOT NULL,
	`lang` varchar(8) NOT NULL,
	`asked_at` datetime(3) NOT NULL,
	`answered_at` datetime(3),
	`answered_by` varchar(191),
	`answer` text,
	`open_until` datetime(3),
	`downloaded_at` datetime(3),
	`downloads` int NOT NULL,
	CONSTRAINT `file_requests_id` PRIMARY KEY(`id`),
	CONSTRAINT `file_requests_open_unique` UNIQUE(`open_key`)
);
--> statement-breakpoint
ALTER TABLE `file_requests` ADD CONSTRAINT `file_requests_client_id_clients_id_fk` FOREIGN KEY (`client_id`) REFERENCES `clients`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `file_requests` ADD CONSTRAINT `file_requests_app_id_apps_id_fk` FOREIGN KEY (`app_id`) REFERENCES `apps`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX `file_requests_status_idx` ON `file_requests` (`status`,`asked_at`);--> statement-breakpoint
CREATE INDEX `file_requests_app_idx` ON `file_requests` (`app_id`,`asked_at`);