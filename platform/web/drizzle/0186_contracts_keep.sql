ALTER TABLE `contracts` ADD `account_deleted_at` datetime(3);--> statement-breakpoint
CREATE INDEX `contracts_account_deleted_idx` ON `contracts` (`account_deleted_at`);--> statement-breakpoint
-- 252 A lawyer reviewed the starting service agreement (the owner, 5 December 2026): its first version, in each language, is marked reviewed. Safe to run again.
UPDATE `contract_templates` SET `review` = 'reviewed' WHERE `family` = 'service' AND `version` = 1 AND `created_by` = 'system';
