CREATE TABLE `subscribers` (
	`id` integer PRIMARY KEY NOT NULL,
	`email` text NOT NULL,
	`created_at` integer DEFAULT '"2026-01-13T21:13:45.462Z"' NOT NULL,
	`updated_at` integer DEFAULT '"2026-01-13T21:13:45.462Z"' NOT NULL,
	`traffic_course` text,
	`device` text,
	`email_verified` integer,
	`unsubscribed` integer,
	`confirmation_token` integer,
	CONSTRAINT "email" CHECK("subscribers"."email" LIKE '%@%.%')
);
--> statement-breakpoint
CREATE UNIQUE INDEX `subscribers_email_unique` ON `subscribers` (`email`);