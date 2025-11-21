CREATE TABLE `fundamental_factors` (
	`id` int AUTO_INCREMENT NOT NULL,
	`record_date` timestamp NOT NULL,
	`factor_type` varchar(64) NOT NULL,
	`factor_name` varchar(128) NOT NULL,
	`factor_value` varchar(512) NOT NULL,
	`unit` varchar(32),
	`impact` varchar(32),
	`description` text,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `fundamental_factors_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `futures_prices` (
	`id` int AUTO_INCREMENT NOT NULL,
	`contract_code` varchar(32) NOT NULL,
	`trading_date` timestamp NOT NULL,
	`open_price` int NOT NULL,
	`high_price` int NOT NULL,
	`low_price` int NOT NULL,
	`close_price` int NOT NULL,
	`settle_price` int NOT NULL,
	`volume` int NOT NULL,
	`open_interest` int NOT NULL,
	`turnover` int NOT NULL,
	`price_change` int NOT NULL,
	`price_change_percent` int NOT NULL,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `futures_prices_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `price_anomalies` (
	`id` int AUTO_INCREMENT NOT NULL,
	`detected_at` timestamp NOT NULL,
	`contract_code` varchar(32) NOT NULL,
	`anomaly_type` varchar(64) NOT NULL,
	`severity` varchar(32) NOT NULL,
	`price_at_detection` int NOT NULL,
	`change_percent` int NOT NULL,
	`possible_cause` text,
	`related_factors` text,
	`resolved` boolean NOT NULL DEFAULT false,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `price_anomalies_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `price_predictions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`prediction_date` timestamp NOT NULL,
	`target_date` timestamp NOT NULL,
	`contract_code` varchar(32) NOT NULL,
	`predicted_price` int NOT NULL,
	`confidence_level` int NOT NULL,
	`model_type` varchar(64) NOT NULL,
	`mae` int,
	`rmse` int,
	`actual_price` int,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `price_predictions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `trading_advices` (
	`id` int AUTO_INCREMENT NOT NULL,
	`advice_date` timestamp NOT NULL,
	`contract_code` varchar(32) NOT NULL,
	`advice_type` varchar(32) NOT NULL,
	`target_price` int,
	`stop_loss` int,
	`take_profit` int,
	`risk_level` varchar(32) NOT NULL,
	`confidence` int NOT NULL,
	`reasoning` text NOT NULL,
	`valid_until` timestamp,
	`status` varchar(32) NOT NULL DEFAULT 'active',
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `trading_advices_id` PRIMARY KEY(`id`)
);
