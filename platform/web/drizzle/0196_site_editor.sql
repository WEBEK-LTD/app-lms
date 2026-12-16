CREATE TABLE `site_page_versions` (
	`page_key` varchar(64) NOT NULL,
	`version` int NOT NULL,
	`document` longtext,
	`note` varchar(200) NOT NULL,
	`published_at` datetime(3) NOT NULL,
	`published_by` varchar(191) NOT NULL,
	CONSTRAINT `site_page_versions_page_key_version_pk` PRIMARY KEY(`page_key`,`version`)
);
--> statement-breakpoint
CREATE TABLE `site_pages` (
	`page_key` varchar(64) NOT NULL,
	`draft` longtext,
	`draft_at` datetime(3),
	`draft_by` varchar(191),
	`published` longtext,
	`version` int NOT NULL DEFAULT 0,
	`published_at` datetime(3),
	`published_by` varchar(191),
	`rev` int NOT NULL DEFAULT 0,
	`updated_at` datetime(3) NOT NULL,
	CONSTRAINT `site_pages_page_key` PRIMARY KEY(`page_key`)
);
