CREATE TABLE `reviews` (
	`submission` text PRIMARY KEY NOT NULL,
	`received` integer NOT NULL,
	`client` text NOT NULL,
	`reviewer` text NOT NULL,
	`queue` text NOT NULL,
	`clip` text NOT NULL,
	`physical` integer NOT NULL,
	`instruction` integer NOT NULL,
	`decision` text NOT NULL,
	`payload` text NOT NULL
);
--> statement-breakpoint
CREATE INDEX `reviews_received` ON `reviews` (`received`,`submission`);--> statement-breakpoint
CREATE INDEX `reviews_client` ON `reviews` (`client`,`clip`,`received`);--> statement-breakpoint
CREATE INDEX `reviews_group` ON `reviews` (`queue`,`clip`,`reviewer`,`received`);