CREATE TABLE `mailbox_drafts` (
	`id` varchar(36) NOT NULL,
	`mailbox_id` varchar(36) NOT NULL,
	`user_id` varchar(36) NOT NULL,
	`thread_id` varchar(36),
	`to_addresses` longtext NOT NULL,
	`cc_addresses` longtext NOT NULL,
	`subject` varchar(500) NOT NULL,
	`body_text` mediumtext NOT NULL,
	`updated_at` datetime(3) NOT NULL,
	CONSTRAINT `mailbox_drafts_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `mailbox_messages` (
	`id` varchar(36) NOT NULL,
	`mailbox_id` varchar(36) NOT NULL,
	`thread_id` varchar(36) NOT NULL,
	`direction` varchar(3) NOT NULL,
	`path` varchar(255),
	`uid_validity` varchar(20),
	`uid` int unsigned,
	`message_hash` varchar(64) NOT NULL,
	`message_id` varchar(998),
	`reference_ids` longtext,
	`from_address` longtext NOT NULL,
	`to_addresses` longtext NOT NULL,
	`cc_addresses` longtext NOT NULL,
	`reply_to` longtext,
	`subject` varchar(500) NOT NULL,
	`body_text` mediumtext NOT NULL,
	`body_html` mediumtext,
	`cut` boolean NOT NULL DEFAULT false,
	`attachments` longtext NOT NULL,
	`seen` boolean NOT NULL,
	`pending` longtext,
	`sent_by` varchar(36),
	`send_key` varchar(36),
	`send_state` varchar(8),
	`at` datetime(3) NOT NULL,
	`created_at` datetime(3) NOT NULL,
	CONSTRAINT `mailbox_messages_id` PRIMARY KEY(`id`),
	CONSTRAINT `mailbox_messages_once` UNIQUE(`mailbox_id`,`message_hash`),
	CONSTRAINT `mailbox_messages_send_once` UNIQUE(`send_key`)
);
--> statement-breakpoint
CREATE TABLE `mailbox_answers` (
	`id` varchar(36) NOT NULL,
	`name` varchar(80) NOT NULL,
	`body_text` text NOT NULL,
	`updated_by` varchar(191) NOT NULL,
	`updated_at` datetime(3) NOT NULL,
	CONSTRAINT `mailbox_answers_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `mailbox_threads` (
	`id` varchar(36) NOT NULL,
	`mailbox_id` varchar(36) NOT NULL,
	`subject` varchar(500) NOT NULL,
	`with_name` varchar(200) NOT NULL,
	`with_address` varchar(254) NOT NULL,
	`snippet` varchar(300) NOT NULL,
	`folder` varchar(8) NOT NULL,
	`unread` int NOT NULL DEFAULT 0,
	`messages` int NOT NULL DEFAULT 0,
	`attachments` boolean NOT NULL DEFAULT false,
	`last_at` datetime(3) NOT NULL,
	`assigned_to` varchar(36),
	`answered_by` varchar(36),
	`answered_at` datetime(3),
	CONSTRAINT `mailbox_threads_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `mailbox_people` (
	`mailbox_id` varchar(36) NOT NULL,
	`user_id` varchar(36) NOT NULL,
	CONSTRAINT `mailbox_people_mailbox_id_user_id_pk` PRIMARY KEY(`mailbox_id`,`user_id`)
);
--> statement-breakpoint
CREATE TABLE `mailboxes` (
	`id` varchar(36) NOT NULL,
	`owner_user_id` varchar(36),
	`name` varchar(80) NOT NULL,
	`address` varchar(254) NOT NULL,
	`colour` varchar(7) NOT NULL,
	`signature` text,
	`imap_host` varchar(253) NOT NULL,
	`imap_port` int NOT NULL,
	`smtp_host` varchar(253) NOT NULL,
	`smtp_port` int NOT NULL,
	`username` varchar(254) NOT NULL,
	`password_encrypted` text NOT NULL,
	`enabled` boolean NOT NULL DEFAULT true,
	`folders` longtext,
	`uid_validity` varchar(20),
	`last_uid` int unsigned NOT NULL DEFAULT 0,
	`busy_until` datetime(3),
	`next_check_at` datetime(3) NOT NULL,
	`last_checked_at` datetime(3),
	`last_ok_at` datetime(3),
	`failures` int NOT NULL DEFAULT 0,
	`error` longtext,
	`created_by` varchar(191) NOT NULL,
	`created_at` datetime(3) NOT NULL,
	`updated_at` datetime(3) NOT NULL,
	CONSTRAINT `mailboxes_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `staff_cursors` (
	`cursor_key` varchar(40) NOT NULL,
	`at` datetime(3) NOT NULL,
	CONSTRAINT `staff_cursors_cursor_key` PRIMARY KEY(`cursor_key`)
);
--> statement-breakpoint
CREATE TABLE `staff_devices` (
	`id` varchar(36) NOT NULL,
	`user_id` varchar(36) NOT NULL,
	`name` varchar(100) NOT NULL,
	`platform` varchar(8) NOT NULL,
	`app_version` varchar(20),
	`language` varchar(8),
	`refresh_hash` varchar(64) NOT NULL,
	`refresh_expires_at` datetime(3) NOT NULL,
	`session_version` int NOT NULL,
	`push_token` varchar(512),
	`push_provider` varchar(4) NOT NULL DEFAULT 'fcm',
	`push_settings` longtext,
	`created_at` datetime(3) NOT NULL,
	`last_seen_at` datetime(3) NOT NULL,
	CONSTRAINT `staff_devices_id` PRIMARY KEY(`id`),
	CONSTRAINT `staff_devices_refresh_unique` UNIQUE(`refresh_hash`)
);
--> statement-breakpoint
ALTER TABLE `mailbox_drafts` ADD CONSTRAINT `mailbox_drafts_mailbox_id_mailboxes_id_fk` FOREIGN KEY (`mailbox_id`) REFERENCES `mailboxes`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `mailbox_drafts` ADD CONSTRAINT `mailbox_drafts_user_id_users_id_fk` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `mailbox_drafts` ADD CONSTRAINT `mailbox_drafts_thread_id_mailbox_threads_id_fk` FOREIGN KEY (`thread_id`) REFERENCES `mailbox_threads`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `mailbox_messages` ADD CONSTRAINT `mailbox_messages_mailbox_id_mailboxes_id_fk` FOREIGN KEY (`mailbox_id`) REFERENCES `mailboxes`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `mailbox_messages` ADD CONSTRAINT `mailbox_messages_thread_id_mailbox_threads_id_fk` FOREIGN KEY (`thread_id`) REFERENCES `mailbox_threads`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `mailbox_messages` ADD CONSTRAINT `mailbox_messages_sent_by_users_id_fk` FOREIGN KEY (`sent_by`) REFERENCES `users`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `mailbox_threads` ADD CONSTRAINT `mailbox_threads_mailbox_id_mailboxes_id_fk` FOREIGN KEY (`mailbox_id`) REFERENCES `mailboxes`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `mailbox_threads` ADD CONSTRAINT `mailbox_threads_assigned_to_users_id_fk` FOREIGN KEY (`assigned_to`) REFERENCES `users`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `mailbox_threads` ADD CONSTRAINT `mailbox_threads_answered_by_users_id_fk` FOREIGN KEY (`answered_by`) REFERENCES `users`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `mailbox_people` ADD CONSTRAINT `mailbox_people_mailbox_id_mailboxes_id_fk` FOREIGN KEY (`mailbox_id`) REFERENCES `mailboxes`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `mailbox_people` ADD CONSTRAINT `mailbox_people_user_id_users_id_fk` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `mailboxes` ADD CONSTRAINT `mailboxes_owner_user_id_users_id_fk` FOREIGN KEY (`owner_user_id`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `staff_devices` ADD CONSTRAINT `staff_devices_user_id_users_id_fk` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX `mailbox_drafts_user_idx` ON `mailbox_drafts` (`user_id`,`updated_at`);--> statement-breakpoint
CREATE INDEX `mailbox_drafts_thread_idx` ON `mailbox_drafts` (`thread_id`);--> statement-breakpoint
CREATE INDEX `mailbox_messages_thread_idx` ON `mailbox_messages` (`thread_id`,`at`);--> statement-breakpoint
CREATE INDEX `mailbox_messages_uid_idx` ON `mailbox_messages` (`mailbox_id`,`path`,`uid`);--> statement-breakpoint
CREATE INDEX `mailbox_messages_old_idx` ON `mailbox_messages` (`at`);--> statement-breakpoint
CREATE INDEX `mailbox_threads_list_idx` ON `mailbox_threads` (`mailbox_id`,`folder`,`last_at`);--> statement-breakpoint
CREATE INDEX `mailbox_threads_unread_idx` ON `mailbox_threads` (`mailbox_id`,`folder`,`unread`);--> statement-breakpoint
CREATE INDEX `mailbox_people_user_idx` ON `mailbox_people` (`user_id`);--> statement-breakpoint
CREATE INDEX `mailboxes_due_idx` ON `mailboxes` (`enabled`,`next_check_at`);--> statement-breakpoint
CREATE INDEX `mailboxes_owner_idx` ON `mailboxes` (`owner_user_id`);--> statement-breakpoint
CREATE INDEX `staff_devices_user_idx` ON `staff_devices` (`user_id`,`last_seen_at`);--> statement-breakpoint
CREATE INDEX `staff_devices_push_idx` ON `staff_devices` (`push_token`);