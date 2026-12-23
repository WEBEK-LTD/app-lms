ALTER TABLE `licenses` ADD `last_payment_id` varchar(36);--> statement-breakpoint
ALTER TABLE `plan_payments` ADD `undelivered_since` datetime(3);--> statement-breakpoint
ALTER TABLE `yallapp_subscriptions` ADD `stop_asked_at` datetime(3);--> statement-breakpoint
CREATE INDEX `plan_payments_undelivered_idx` ON `plan_payments` (`undelivered_since`);