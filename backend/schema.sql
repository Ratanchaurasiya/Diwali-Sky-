-- Shared MySQL 9.7.4.1 LTS Schema for 9-Web-App Real Estate Architecture
-- Character Set & Collation: utf8mb4 / utf8mb4_0900_ai_ci (100% identical across all 9 apps)
--
-- Lifecycle:
--   `leads` acts as a strictly validated, duplicate-free unsynced staging queue.
--   Once a lead is successfully pushed (or pulled) to the ERP system, it is
--   automatically deleted from `leads` and `projects.synced_leads_count` is incremented,
--   preventing previously synced leads from ever being re-pushed in subsequent sync cycles.
--
-- Recommended MySQL 9.x user provisioning (caching_sha2_password — mysql_native_password is removed in MySQL 9.x):
--   CREATE DATABASE IF NOT EXISTS `real_estate_leads`
--     CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
--   CREATE USER IF NOT EXISTS 're_leads_app'@'%'
--     IDENTIFIED WITH caching_sha2_password BY '<STRONG_RANDOM_PASSWORD>';
--   GRANT SELECT, INSERT, UPDATE, DELETE, CREATE, INDEX, ALTER, REFERENCES
--     ON `real_estate_leads`.* TO 're_leads_app'@'%';
--   FLUSH PRIVILEGES;

CREATE TABLE IF NOT EXISTS `projects` (
  `project_key` VARCHAR(64) NOT NULL,
  `project_name` VARCHAR(160) NOT NULL,
  `lead_prefix` VARCHAR(12) NOT NULL DEFAULT 'LD',
  `city` VARCHAR(80) NOT NULL DEFAULT 'Ahmedabad',
  `location` VARCHAR(255) NOT NULL DEFAULT '',
  `default_configuration` VARCHAR(160) NOT NULL DEFAULT '',
  `portal_client_id` VARCHAR(64) NOT NULL DEFAULT '',
  `synced_leads_count` BIGINT UNSIGNED NOT NULL DEFAULT 0,
  `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`project_key`),
  INDEX `idx_projects_client_id` (`portal_client_id`),
  CONSTRAINT `chk_projects_key` CHECK (CHAR_LENGTH(TRIM(`project_key`)) >= 2),
  CONSTRAINT `chk_projects_name` CHECK (CHAR_LENGTH(TRIM(`project_name`)) >= 1)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS `leads` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `lead_id` VARCHAR(40) NOT NULL,
  `project_key` VARCHAR(64) NOT NULL,
  `project_id` VARCHAR(64) NOT NULL DEFAULT '',
  `project_name` VARCHAR(160) NOT NULL,
  `full_name` VARCHAR(120) NOT NULL,
  `phone` VARCHAR(32) NOT NULL,
  `phone_digits` VARCHAR(20) NOT NULL,
  `email` VARCHAR(160) NOT NULL DEFAULT '',
  `min_budget` VARCHAR(32) NOT NULL DEFAULT '',
  `max_budget` VARCHAR(32) NOT NULL DEFAULT '',
  `configuration` VARCHAR(160) NOT NULL DEFAULT '',
  `possession_status` VARCHAR(80) NOT NULL DEFAULT '',
  `locality_preferences` VARCHAR(160) NOT NULL DEFAULT '',
  `min_floor` VARCHAR(16) NOT NULL DEFAULT '',
  `max_floor` VARCHAR(16) NOT NULL DEFAULT '',
  `preferred_floor` VARCHAR(80) NOT NULL DEFAULT '',
  `inquiry_type` VARCHAR(100) NOT NULL DEFAULT 'New Booking Inquiry',
  `visit_date` VARCHAR(32) NOT NULL DEFAULT '',
  `rating` VARCHAR(80) NOT NULL DEFAULT '',
  `source_domain` VARCHAR(200) NOT NULL DEFAULT '',
  `source_page` VARCHAR(160) NOT NULL DEFAULT '/inquiry',
  `created_at` VARCHAR(32) NOT NULL,
  `created_at_ms` BIGINT NOT NULL,
  `erp_status` VARCHAR(24) NOT NULL DEFAULT 'pending',
  `erp_retry_count` INT UNSIGNED NOT NULL DEFAULT 0,
  `last_erp_attempt_at` VARCHAR(32) NULL,
  `payload_json` JSON NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_leads_lead_id` (`lead_id`),
  UNIQUE KEY `uk_leads_project_phone` (`project_key`, `phone_digits`),
  INDEX `idx_leads_proj_time` (`project_key`, `created_at_ms` DESC, `id` DESC),
  INDEX `idx_leads_created` (`created_at_ms` DESC, `id` DESC),
  INDEX `idx_leads_retry` (`project_key`, `erp_status`, `erp_retry_count`, `created_at_ms` ASC),
  CONSTRAINT `fk_leads_project`
    FOREIGN KEY (`project_key`) REFERENCES `projects` (`project_key`)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT `chk_leads_lead_id` CHECK (CHAR_LENGTH(TRIM(`lead_id`)) >= 4),
  CONSTRAINT `chk_leads_project_key` CHECK (CHAR_LENGTH(TRIM(`project_key`)) >= 2),
  CONSTRAINT `chk_leads_full_name` CHECK (CHAR_LENGTH(TRIM(`full_name`)) >= 2),
  CONSTRAINT `chk_leads_phone_digits` CHECK (`phone_digits` REGEXP '^[0-9]{10,15}$'),
  CONSTRAINT `chk_leads_email` CHECK (`email` = '' OR `email` REGEXP '^[^[:space:]@]+@[^[:space:]@]+\\.[^[:space:]@]{2,}$'),
  CONSTRAINT `chk_leads_created_at_ms` CHECK (`created_at_ms` > 0),
  CONSTRAINT `chk_leads_erp_status` CHECK (`erp_status` IN ('pending', 'failed'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS `pull_logs` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `timestamp` VARCHAR(32) NOT NULL,
  `project_key` VARCHAR(64) NULL,
  `status` SMALLINT UNSIGNED NOT NULL,
  `endpoint` VARCHAR(160) NOT NULL DEFAULT '',
  `method` VARCHAR(10) NOT NULL DEFAULT 'GET',
  `auth_mode` VARCHAR(40) NOT NULL DEFAULT '',
  `leads_returned` INT UNSIGNED NOT NULL DEFAULT 0,
  `client_ip` VARCHAR(64) NOT NULL DEFAULT '',
  `payload_json` JSON NOT NULL,
  PRIMARY KEY (`id`),
  INDEX `idx_pull_logs_proj_time` (`project_key`, `id` DESC),
  CONSTRAINT `chk_pull_logs_status` CHECK (`status` BETWEEN 100 AND 599)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
