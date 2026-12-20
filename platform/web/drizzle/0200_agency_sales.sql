CREATE TABLE `agency_sales` (
	`id` varchar(36) NOT NULL,
	`agency_id` varchar(36) NOT NULL,
	`client_id` varchar(36) NOT NULL,
	`app_id` varchar(36),
	`kind` varchar(16) NOT NULL DEFAULT 'plan',
	`plan` varchar(16),
	`item` varchar(64),
	`period` varchar(16) NOT NULL,
	`renews` varchar(36),
	`amount_cents` bigint unsigned NOT NULL,
	`currency` varchar(3) NOT NULL,
	`method` varchar(16) NOT NULL,
	`status` varchar(16) NOT NULL,
	`token_hash` varchar(64),
	`provider_ref` varchar(191),
	`payment_id` varchar(100),
	`confirmed_by` varchar(191),
	`plan_payment_id` varchar(36),
	`created_at` datetime(3) NOT NULL,
	`paid_at` datetime(3),
	`started_at` datetime(3),
	CONSTRAINT `agency_sales_id` PRIMARY KEY(`id`),
	CONSTRAINT `agency_sales_token_unique` UNIQUE(`token_hash`),
	CONSTRAINT `agency_sales_payment_unique` UNIQUE(`plan_payment_id`)
);
--> statement-breakpoint
ALTER TABLE `agencies` ADD `sales` longtext;--> statement-breakpoint
ALTER TABLE `agency_sales` ADD CONSTRAINT `agency_sales_agency_id_agencies_id_fk` FOREIGN KEY (`agency_id`) REFERENCES `agencies`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `agency_sales` ADD CONSTRAINT `agency_sales_client_id_clients_id_fk` FOREIGN KEY (`client_id`) REFERENCES `clients`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `agency_sales` ADD CONSTRAINT `agency_sales_app_id_apps_id_fk` FOREIGN KEY (`app_id`) REFERENCES `apps`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `agency_sales` ADD CONSTRAINT `agency_sales_plan_payment_id_plan_payments_id_fk` FOREIGN KEY (`plan_payment_id`) REFERENCES `plan_payments`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX `agency_sales_agency_idx` ON `agency_sales` (`agency_id`,`created_at`);--> statement-breakpoint
CREATE INDEX `agency_sales_client_idx` ON `agency_sales` (`client_id`,`created_at`);