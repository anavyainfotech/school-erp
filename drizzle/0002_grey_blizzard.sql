CREATE TABLE `user_branch_access` (
	`user_id` text PRIMARY KEY NOT NULL,
	`school_id` text NOT NULL,
	`branch_id` text NOT NULL,
	`created_at` text DEFAULT (CURRENT_TIMESTAMP) NOT NULL,
	FOREIGN KEY (`school_id`,`user_id`) REFERENCES `users`(`school_id`,`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`school_id`,`branch_id`) REFERENCES `branches`(`school_id`,`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `users_school_id_unique` ON `users` (`school_id`,`id`);