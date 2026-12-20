CREATE TABLE `agencies` (
	`id` varchar(36) NOT NULL,
	`client_id` varchar(36) NOT NULL,
	`name` varchar(120) NOT NULL,
	`status` varchar(16) NOT NULL,
	`tier` varchar(32) NOT NULL,
	`discount_bp` int,
	`no_contact` boolean NOT NULL DEFAULT false,
	`created_at` datetime(3) NOT NULL,
	`updated_at` datetime(3) NOT NULL,
	`ended_at` datetime(3),
	CONSTRAINT `agencies_id` PRIMARY KEY(`id`),
	CONSTRAINT `agencies_client_unique` UNIQUE(`client_id`)
);
--> statement-breakpoint
ALTER TABLE `clients` ADD `agency_id` varchar(36);--> statement-breakpoint
ALTER TABLE `agencies` ADD CONSTRAINT `agencies_client_id_clients_id_fk` FOREIGN KEY (`client_id`) REFERENCES `clients`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX `agencies_status_idx` ON `agencies` (`status`);--> statement-breakpoint
ALTER TABLE `clients` ADD CONSTRAINT `clients_agency_id_agencies_id_fk` FOREIGN KEY (`agency_id`) REFERENCES `agencies`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX `clients_agency_idx` ON `clients` (`agency_id`);