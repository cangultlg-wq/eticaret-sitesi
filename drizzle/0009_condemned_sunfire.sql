ALTER TABLE `users` ADD `passwordResetToken` text;--> statement-breakpoint
ALTER TABLE `users` ADD `passwordResetTokenExpiry` timestamp;