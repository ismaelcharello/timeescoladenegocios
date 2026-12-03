CREATE TABLE `event_collaborators` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`event_id` integer NOT NULL,
	`member_email` text NOT NULL,
	`role` text NOT NULL,
	`added_by_email` text DEFAULT '' NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	FOREIGN KEY (`event_id`) REFERENCES `events`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `event_collaborators_unique` ON `event_collaborators` (`event_id`,`member_email`);--> statement-breakpoint
CREATE INDEX `event_collaborators_event_idx` ON `event_collaborators` (`event_id`);--> statement-breakpoint
CREATE INDEX `event_collaborators_email_idx` ON `event_collaborators` (`member_email`);
