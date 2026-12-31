CREATE TABLE `users` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `username` varchar(24) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `mode` enum('starter','steady','ladder','custom') NOT NULL,
  `start_date` date NOT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `email` varchar(190) DEFAULT NULL,
  `on_board` tinyint(1) NOT NULL DEFAULT 1,
  `reminders_on` tinyint(1) NOT NULL DEFAULT 0,
  `reminder_time` char(5) NOT NULL DEFAULT '09:00',
  `sent_morning` date DEFAULT NULL,
  `sent_evening` date DEFAULT NULL,
  `sent_final` date DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `users_username_unique` (`username`)
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE `daily_logs` (
  `user_id` int(10) unsigned NOT NULL,
  `log_date` date NOT NULL,
  `amount` decimal(10,2) NOT NULL,
  `note` varchar(120) DEFAULT NULL,
  `logged_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `is_sealed` tinyint(1) NOT NULL DEFAULT 1,
  `physical_confirmed` tinyint(1) NOT NULL DEFAULT 0,
  PRIMARY KEY (`user_id`,`log_date`),
  CONSTRAINT `entries_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE `circles` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(40) NOT NULL,
  `invite_code` varchar(16) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `circles_invite_code_unique` (`invite_code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE `circle_members` (
  `circle_id` int(10) unsigned NOT NULL,
  `user_id` int(10) unsigned NOT NULL,
  PRIMARY KEY (`circle_id`,`user_id`),
  KEY `circle_members_user_id_foreign` (`user_id`),
  CONSTRAINT `circle_members_circle_id_foreign` FOREIGN KEY (`circle_id`) REFERENCES `circles` (`id`) ON DELETE CASCADE,
  CONSTRAINT `circle_members_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE `push_subscriptions` (
  `endpoint_hash` char(64) NOT NULL,
  `user_id` int(10) unsigned NOT NULL,
  `endpoint` text NOT NULL,
  `p256dh` varchar(255) NOT NULL,
  `auth` varchar(255) NOT NULL,
  PRIMARY KEY (`endpoint_hash`),
  KEY `push_subscriptions_user_id_foreign` (`user_id`),
  CONSTRAINT `push_subscriptions_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
