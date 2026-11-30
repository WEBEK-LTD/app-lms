CREATE TABLE `community_starter_items` (
	`tenant_id` varchar(64) NOT NULL DEFAULT 'yallapp',
	`item_key` varchar(160) NOT NULL,
	`kind` varchar(16) NOT NULL,
	`target_id` varchar(36) NOT NULL,
	`hash` varchar(64) NOT NULL,
	`imported_at` datetime(3) NOT NULL,
	CONSTRAINT `community_starter_items_tenant_id_item_key_pk` PRIMARY KEY(`tenant_id`,`item_key`)
);
