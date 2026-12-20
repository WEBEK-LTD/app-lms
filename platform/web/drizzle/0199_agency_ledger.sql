CREATE TABLE `agency_ledger` (
	`id` varchar(36) NOT NULL,
	`agency_id` varchar(36) NOT NULL,
	`kind` varchar(16) NOT NULL,
	`amount_cents` bigint NOT NULL,
	`currency` varchar(3) NOT NULL,
	`client_id` varchar(36),
	`app_id` varchar(36),
	`plan_payment_id` varchar(36),
	`note` varchar(300) NOT NULL,
	`created_by` varchar(191),
	`created_at` datetime(3) NOT NULL,
	CONSTRAINT `agency_ledger_id` PRIMARY KEY(`id`),
	CONSTRAINT `agency_ledger_payment_unique` UNIQUE(`plan_payment_id`)
);
--> statement-breakpoint
ALTER TABLE `plan_payments` ADD `agency_id` varchar(36);--> statement-breakpoint
ALTER TABLE `agency_ledger` ADD CONSTRAINT `agency_ledger_agency_id_agencies_id_fk` FOREIGN KEY (`agency_id`) REFERENCES `agencies`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `agency_ledger` ADD CONSTRAINT `agency_ledger_client_id_clients_id_fk` FOREIGN KEY (`client_id`) REFERENCES `clients`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `agency_ledger` ADD CONSTRAINT `agency_ledger_app_id_apps_id_fk` FOREIGN KEY (`app_id`) REFERENCES `apps`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `agency_ledger` ADD CONSTRAINT `agency_ledger_plan_payment_id_plan_payments_id_fk` FOREIGN KEY (`plan_payment_id`) REFERENCES `plan_payments`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX `agency_ledger_agency_idx` ON `agency_ledger` (`agency_id`,`created_at`);--> statement-breakpoint
ALTER TABLE `plan_payments` ADD CONSTRAINT `plan_payments_agency_id_agencies_id_fk` FOREIGN KEY (`agency_id`) REFERENCES `agencies`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX `plan_payments_agency_idx` ON `plan_payments` (`agency_id`,`created_at`);