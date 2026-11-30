ALTER TABLE `plugin_releases` DROP INDEX `plugin_releases_version_unique`;--> statement-breakpoint
ALTER TABLE `plugin_releases` ADD `product` varchar(32) DEFAULT 'yallapp' NOT NULL;--> statement-breakpoint
ALTER TABLE `plugin_releases` ADD CONSTRAINT `plugin_releases_product_version_unique` UNIQUE(`product`,`version`);