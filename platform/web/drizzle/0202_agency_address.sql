ALTER TABLE `agencies` ADD `domain` varchar(191);--> statement-breakpoint
ALTER TABLE `agencies` ADD `domain_live` boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE `agencies` ADD `subdomain` varchar(40);--> statement-breakpoint
ALTER TABLE `agencies` ADD CONSTRAINT `agencies_domain_unique` UNIQUE(`domain`);--> statement-breakpoint
ALTER TABLE `agencies` ADD CONSTRAINT `agencies_subdomain_unique` UNIQUE(`subdomain`);