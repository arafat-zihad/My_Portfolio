CREATE TABLE `article_metrics` (
	`article_slug` text PRIMARY KEY NOT NULL,
	`visits` integer NOT NULL,
	`synced_at` integer NOT NULL,
	CONSTRAINT "article_metrics_slug_not_empty" CHECK(length("article_metrics"."article_slug") > 0),
	CONSTRAINT "article_metrics_visits_valid" CHECK(typeof("article_metrics"."visits") = 'integer' and "article_metrics"."visits" between 0 and 9007199254740991),
	CONSTRAINT "article_metrics_synced_at_valid" CHECK(typeof("article_metrics"."synced_at") = 'integer' and "article_metrics"."synced_at" between 1 and 8640000000000000)
);
