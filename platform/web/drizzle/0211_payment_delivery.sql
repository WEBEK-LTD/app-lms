ALTER TABLE `plan_payments` ADD `undelivered_since` datetime(3);--> statement-breakpoint
ALTER TABLE `plan_payments` ADD `given_at` datetime(3);--> statement-breakpoint
ALTER TABLE `yallapp_subscriptions` ADD `stop_asked_at` datetime(3);--> statement-breakpoint
ALTER TABLE `yallapp_subscriptions` ADD `sandbox` boolean DEFAULT false NOT NULL;--> statement-breakpoint
CREATE INDEX `plan_payments_undelivered_idx` ON `plan_payments` (`undelivered_since`);