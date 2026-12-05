CREATE TABLE `academic_sessions` (
	`id` text PRIMARY KEY NOT NULL,
	`school_id` text NOT NULL,
	`name` text NOT NULL,
	`start_date` text NOT NULL,
	`end_date` text NOT NULL,
	`is_active` integer DEFAULT false NOT NULL,
	`created_at` text DEFAULT (CURRENT_TIMESTAMP) NOT NULL,
	FOREIGN KEY (`school_id`) REFERENCES `schools`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "sessions_name_required" CHECK(length(trim("academic_sessions"."name")) > 0),
	CONSTRAINT "sessions_active_boolean" CHECK("academic_sessions"."is_active" in (0, 1)),
	CONSTRAINT "sessions_valid_dates" CHECK(date("academic_sessions"."start_date", '+0 days') is not null and date("academic_sessions"."end_date", '+0 days') is not null and "academic_sessions"."start_date" = date("academic_sessions"."start_date", '+0 days') and "academic_sessions"."end_date" = date("academic_sessions"."end_date", '+0 days') and "academic_sessions"."end_date" > "academic_sessions"."start_date")
);
--> statement-breakpoint
CREATE UNIQUE INDEX `sessions_school_id_unique` ON `academic_sessions` (`school_id`,`id`);--> statement-breakpoint
CREATE UNIQUE INDEX `sessions_school_name_unique` ON `academic_sessions` (`school_id`,lower(trim("name")));--> statement-breakpoint
CREATE UNIQUE INDEX `sessions_one_active_per_school` ON `academic_sessions` (`school_id`) WHERE "academic_sessions"."is_active" = 1;--> statement-breakpoint
CREATE TABLE `branches` (
	`id` text PRIMARY KEY NOT NULL,
	`school_id` text NOT NULL,
	`name` text NOT NULL,
	`address` text,
	`phone` text,
	`created_at` text DEFAULT (CURRENT_TIMESTAMP) NOT NULL,
	FOREIGN KEY (`school_id`) REFERENCES `schools`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "branches_name_required" CHECK(length(trim("branches"."name")) > 0)
);
--> statement-breakpoint
CREATE UNIQUE INDEX `branches_school_id_unique` ON `branches` (`school_id`,`id`);--> statement-breakpoint
CREATE UNIQUE INDEX `branches_school_name_unique` ON `branches` (`school_id`,lower(trim("name")));--> statement-breakpoint
CREATE TABLE `classes` (
	`id` text PRIMARY KEY NOT NULL,
	`school_id` text NOT NULL,
	`name` text NOT NULL,
	`display_order` integer DEFAULT 0 NOT NULL,
	`created_at` text DEFAULT (CURRENT_TIMESTAMP) NOT NULL,
	FOREIGN KEY (`school_id`) REFERENCES `schools`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "classes_name_required" CHECK(length(trim("classes"."name")) > 0),
	CONSTRAINT "classes_order_valid" CHECK(typeof("classes"."display_order") = 'integer' and "classes"."display_order" >= 0)
);
--> statement-breakpoint
CREATE UNIQUE INDEX `classes_school_id_unique` ON `classes` (`school_id`,`id`);--> statement-breakpoint
CREATE UNIQUE INDEX `classes_school_name_unique` ON `classes` (`school_id`,lower(trim("name")));--> statement-breakpoint
CREATE TABLE `sections` (
	`id` text PRIMARY KEY NOT NULL,
	`school_id` text NOT NULL,
	`branch_id` text NOT NULL,
	`session_id` text NOT NULL,
	`class_id` text NOT NULL,
	`name` text NOT NULL,
	`capacity` integer,
	`created_at` text DEFAULT (CURRENT_TIMESTAMP) NOT NULL,
	FOREIGN KEY (`school_id`) REFERENCES `schools`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`school_id`,`branch_id`) REFERENCES `branches`(`school_id`,`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`school_id`,`session_id`) REFERENCES `academic_sessions`(`school_id`,`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`school_id`,`class_id`) REFERENCES `classes`(`school_id`,`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "sections_name_required" CHECK(length(trim("sections"."name")) > 0),
	CONSTRAINT "sections_capacity_valid" CHECK("sections"."capacity" is null or (typeof("sections"."capacity") = 'integer' and "sections"."capacity" > 0))
);
--> statement-breakpoint
CREATE UNIQUE INDEX `sections_scope_name_unique` ON `sections` (`school_id`,`branch_id`,`session_id`,`class_id`,lower(trim("name")));--> statement-breakpoint
ALTER TABLE `schools` ADD `logo_url` text;--> statement-breakpoint
ALTER TABLE `schools` ADD `address` text;--> statement-breakpoint
ALTER TABLE `schools` ADD `email` text;--> statement-breakpoint
ALTER TABLE `schools` ADD `phone` text;