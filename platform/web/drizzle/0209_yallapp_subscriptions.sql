CREATE TABLE `yallapp_subscriptions` (
	`id` varchar(36) NOT NULL,
	`client_id` varchar(36) NOT NULL,
	`app_id` varchar(36),
	`provider` varchar(16) NOT NULL,
	`provider_ref` varchar(191) NOT NULL,
	`customer_ref` varchar(191),
	`first_payment_id` varchar(36) NOT NULL,
	`purpose` varchar(8) NOT NULL,
	`plan` varchar(16),
	`app_addon_id` varchar(36),
	`months` int NOT NULL,
	`amount_cents` bigint unsigned NOT NULL,
	`currency` varchar(3) NOT NULL,
	`status` varchar(16) NOT NULL,
	`cancel_at_period_end` boolean NOT NULL DEFAULT false,
	`current_period_end` datetime(3),
	`failed_at` datetime(3),
	`failed_ref` varchar(191),
	`pay_url` varchar(1000),
	`created_at` datetime(3) NOT NULL,
	`updated_at` datetime(3) NOT NULL,
	CONSTRAINT `yallapp_subscriptions_id` PRIMARY KEY(`id`),
	CONSTRAINT `yallapp_subscriptions_ref_unique` UNIQUE(`provider`,`provider_ref`)
);
--> statement-breakpoint
ALTER TABLE `plan_payments` ADD `renewal_of` varchar(36);--> statement-breakpoint
ALTER TABLE `yallapp_subscriptions` ADD CONSTRAINT `yallapp_subscriptions_client_id_clients_id_fk` FOREIGN KEY (`client_id`) REFERENCES `clients`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `yallapp_subscriptions` ADD CONSTRAINT `yallapp_subscriptions_app_id_apps_id_fk` FOREIGN KEY (`app_id`) REFERENCES `apps`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX `yallapp_subscriptions_client_idx` ON `yallapp_subscriptions` (`client_id`,`created_at`);--> statement-breakpoint
CREATE INDEX `yallapp_subscriptions_app_idx` ON `yallapp_subscriptions` (`app_id`,`created_at`);