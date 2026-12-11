ALTER TABLE `apps` ADD `download_slug` varchar(64);--> statement-breakpoint
ALTER TABLE `apps` ADD `download_page` longtext;--> statement-breakpoint
ALTER TABLE `apps` ADD CONSTRAINT `apps_download_slug_unique` UNIQUE(`download_slug`);