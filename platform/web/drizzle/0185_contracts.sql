CREATE TABLE `contract_codes` (
	`id` varchar(36) NOT NULL,
	`version_id` varchar(36) NOT NULL,
	`email` varchar(191) NOT NULL,
	`code_hash` varchar(64) NOT NULL,
	`expires_at` datetime(3) NOT NULL,
	`attempts` int NOT NULL DEFAULT 0,
	`verified_at` datetime(3),
	`proof_hash` varchar(64),
	`used_at` datetime(3),
	`created_at` datetime(3) NOT NULL,
	CONSTRAINT `contract_codes_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `contract_events` (
	`id` varchar(36) NOT NULL,
	`contract_id` varchar(36) NOT NULL,
	`version` int,
	`kind` varchar(16) NOT NULL,
	`actor` varchar(191) NOT NULL,
	`ip` varchar(64),
	`user_agent` varchar(512),
	`note` varchar(500),
	`created_at` datetime(3) NOT NULL,
	CONSTRAINT `contract_events_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `contract_signatures` (
	`id` varchar(36) NOT NULL,
	`contract_id` varchar(36) NOT NULL,
	`version_id` varchar(36) NOT NULL,
	`signer_name` varchar(120) NOT NULL,
	`signer_title` varchar(120) NOT NULL,
	`signer_email` varchar(191) NOT NULL,
	`method` varchar(8) NOT NULL,
	`typed_text` varchar(120),
	`image` mediumtext NOT NULL,
	`content_hash` varchar(64) NOT NULL,
	`code_id` varchar(36) NOT NULL,
	`email_verified_at` datetime(3) NOT NULL,
	`ip` varchar(64) NOT NULL,
	`user_agent` varchar(512) NOT NULL,
	`signed_at` datetime(3) NOT NULL,
	CONSTRAINT `contract_signatures_id` PRIMARY KEY(`id`),
	CONSTRAINT `contract_signatures_version_unique` UNIQUE(`version_id`)
);
--> statement-breakpoint
CREATE TABLE `contract_templates` (
	`id` varchar(36) NOT NULL,
	`family` varchar(32) NOT NULL,
	`lang` varchar(2) NOT NULL,
	`version` int NOT NULL,
	`name` varchar(160) NOT NULL,
	`title` varchar(200) NOT NULL,
	`body` mediumtext NOT NULL,
	`review` varchar(16) NOT NULL DEFAULT 'draft',
	`created_by` varchar(191) NOT NULL,
	`created_at` datetime(3) NOT NULL,
	CONSTRAINT `contract_templates_id` PRIMARY KEY(`id`),
	CONSTRAINT `contract_templates_family_lang_version_unique` UNIQUE(`family`,`lang`,`version`)
);
--> statement-breakpoint
CREATE TABLE `contract_versions` (
	`id` varchar(36) NOT NULL,
	`contract_id` varchar(36) NOT NULL,
	`version` int NOT NULL,
	`status` varchar(16) NOT NULL,
	`title` varchar(200) NOT NULL,
	`body` mediumtext NOT NULL,
	`fields` longtext NOT NULL,
	`parties` longtext NOT NULL,
	`content_hash` varchar(64) NOT NULL,
	`token_hash` varchar(64),
	`sent_at` datetime(3),
	`opened_at` datetime(3),
	`signed_at` datetime(3),
	`created_by` varchar(191) NOT NULL,
	`created_at` datetime(3) NOT NULL,
	CONSTRAINT `contract_versions_id` PRIMARY KEY(`id`),
	CONSTRAINT `contract_versions_contract_version_unique` UNIQUE(`contract_id`,`version`),
	CONSTRAINT `contract_versions_token_unique` UNIQUE(`token_hash`)
);
--> statement-breakpoint
CREATE TABLE `contracts` (
	`id` varchar(36) NOT NULL,
	`number` varchar(16) NOT NULL,
	`client_id` varchar(36),
	`company_name` varchar(160) NOT NULL,
	`recipient_email` varchar(191) NOT NULL,
	`lang` varchar(2) NOT NULL,
	`template_id` varchar(36),
	`status` varchar(16) NOT NULL,
	`current_version` int NOT NULL,
	`created_by` varchar(191) NOT NULL,
	`created_at` datetime(3) NOT NULL,
	`updated_at` datetime(3) NOT NULL,
	`cancelled_at` datetime(3),
	CONSTRAINT `contracts_id` PRIMARY KEY(`id`),
	CONSTRAINT `contracts_number_unique` UNIQUE(`number`)
);
--> statement-breakpoint
ALTER TABLE `contract_codes` ADD CONSTRAINT `contract_codes_version_id_contract_versions_id_fk` FOREIGN KEY (`version_id`) REFERENCES `contract_versions`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `contract_events` ADD CONSTRAINT `contract_events_contract_id_contracts_id_fk` FOREIGN KEY (`contract_id`) REFERENCES `contracts`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `contract_signatures` ADD CONSTRAINT `contract_signatures_contract_id_contracts_id_fk` FOREIGN KEY (`contract_id`) REFERENCES `contracts`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `contract_signatures` ADD CONSTRAINT `contract_signatures_version_id_contract_versions_id_fk` FOREIGN KEY (`version_id`) REFERENCES `contract_versions`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `contract_versions` ADD CONSTRAINT `contract_versions_contract_id_contracts_id_fk` FOREIGN KEY (`contract_id`) REFERENCES `contracts`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `contracts` ADD CONSTRAINT `contracts_client_id_clients_id_fk` FOREIGN KEY (`client_id`) REFERENCES `clients`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX `contract_codes_version_idx` ON `contract_codes` (`version_id`,`created_at`);--> statement-breakpoint
CREATE INDEX `contract_events_contract_idx` ON `contract_events` (`contract_id`,`created_at`);--> statement-breakpoint
CREATE INDEX `contract_signatures_contract_idx` ON `contract_signatures` (`contract_id`);--> statement-breakpoint
CREATE INDEX `contracts_client_idx` ON `contracts` (`client_id`);--> statement-breakpoint
CREATE INDEX `contracts_status_idx` ON `contracts` (`status`,`updated_at`);--> statement-breakpoint
CREATE INDEX `contracts_email_idx` ON `contracts` (`recipient_email`);