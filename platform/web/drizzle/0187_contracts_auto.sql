CREATE TABLE `contract_syncs` (
	`client_id` varchar(36) NOT NULL,
	`due_at` datetime(3) NOT NULL,
	`attempts` int NOT NULL DEFAULT 0,
	`last_error` varchar(500),
	`failed_at` datetime(3),
	`created_at` datetime(3) NOT NULL,
	`updated_at` datetime(3) NOT NULL,
	CONSTRAINT `contract_syncs_client_id` PRIMARY KEY(`client_id`)
);
--> statement-breakpoint
ALTER TABLE `contract_versions` ADD `services_key` varchar(64);--> statement-breakpoint
ALTER TABLE `contracts` ADD `auto_client_id` varchar(36);--> statement-breakpoint
ALTER TABLE `contracts` ADD `note` varchar(1000);--> statement-breakpoint
ALTER TABLE `contracts` ADD CONSTRAINT `contracts_auto_client_unique` UNIQUE(`auto_client_id`);--> statement-breakpoint
ALTER TABLE `contract_syncs` ADD CONSTRAINT `contract_syncs_client_id_clients_id_fk` FOREIGN KEY (`client_id`) REFERENCES `clients`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX `contract_syncs_due_idx` ON `contract_syncs` (`due_at`);