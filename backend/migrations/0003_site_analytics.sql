CREATE TABLE `site_analytics` (
	`id` integer PRIMARY KEY NOT NULL,
	`visits` integer NOT NULL,
	`events` integer NOT NULL,
	`from_date` text NOT NULL,
	`until_date` text NOT NULL,
	`synced_at` integer NOT NULL
);
