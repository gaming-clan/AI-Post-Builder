CREATE TABLE `posts` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`sessionId` varchar(64) NOT NULL,
	`platform` enum('twitter','linkedin','instagram','facebook') NOT NULL,
	`content` text NOT NULL,
	`topic` text,
	`tone` varchar(64),
	`audience` text,
	`keywords` text,
	`model` varchar(64) NOT NULL DEFAULT 'sonnet',
	`characterCount` int NOT NULL,
	`imageUrl` text,
	`metadata` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `posts_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `sessions` (
	`id` varchar(64) NOT NULL,
	`userId` int NOT NULL,
	`topic` text,
	`tone` varchar(64),
	`audience` text,
	`keywords` text,
	`model` varchar(64) NOT NULL DEFAULT 'sonnet',
	`videoAnalysisData` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `sessions_id` PRIMARY KEY(`id`)
);
