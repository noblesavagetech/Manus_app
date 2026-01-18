CREATE TABLE `accounts` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`clientId` int NOT NULL,
	`accountNumber` varchar(50),
	`accountName` varchar(255) NOT NULL,
	`accountType` enum('asset','liability','equity','revenue','expense') NOT NULL,
	`accountSubtype` varchar(100),
	`parentAccountId` int,
	`balance` int NOT NULL DEFAULT 0,
	`isActive` int NOT NULL DEFAULT 1,
	`taxCategory` varchar(100),
	`description` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `accounts_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `aiLearningData` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`clientId` int NOT NULL,
	`transactionId` int,
	`originalDescription` text NOT NULL,
	`originalCategory` varchar(100),
	`originalVendor` varchar(255),
	`correctedCategory` varchar(100) NOT NULL,
	`correctedVendor` varchar(255),
	`correctedAccountId` int,
	`learningType` enum('category','vendor','account','rule') NOT NULL,
	`confidence` int,
	`appliedCount` int NOT NULL DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `aiLearningData_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `bankConnections` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`clientId` int NOT NULL,
	`accountId` int,
	`institutionName` varchar(255) NOT NULL,
	`accountType` enum('checking','savings','credit_card','investment','loan') NOT NULL,
	`accountName` varchar(255),
	`last4` varchar(4),
	`status` enum('connected','disconnected','error','pending') NOT NULL DEFAULT 'connected',
	`lastSyncedAt` timestamp,
	`syncFrequency` varchar(50) DEFAULT 'daily',
	`balance` int,
	`availableBalance` int,
	`connectionData` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `bankConnections_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `bookkeepingTransactions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`clientId` int NOT NULL,
	`bankConnectionId` int,
	`documentId` int,
	`transactionDate` timestamp NOT NULL,
	`postDate` timestamp,
	`description` text NOT NULL,
	`amount` int NOT NULL,
	`debitAccountId` int,
	`creditAccountId` int,
	`category` varchar(100),
	`subcategory` varchar(100),
	`vendor` varchar(255),
	`customer` varchar(255),
	`paymentMethod` varchar(50),
	`referenceNumber` varchar(100),
	`isReconciled` int NOT NULL DEFAULT 0,
	`reconciledAt` timestamp,
	`aiCategorized` int NOT NULL DEFAULT 0,
	`aiConfidence` int,
	`isReviewed` int NOT NULL DEFAULT 0,
	`isBillable` int NOT NULL DEFAULT 0,
	`projectId` int,
	`tags` text,
	`notes` text,
	`attachments` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `bookkeepingTransactions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `cashFlowForecasts` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`clientId` int NOT NULL,
	`forecastDate` timestamp NOT NULL,
	`forecastPeriod` int NOT NULL,
	`projectedIncome` int NOT NULL,
	`projectedExpenses` int NOT NULL,
	`projectedCashFlow` int NOT NULL,
	`projectedBalance` int NOT NULL,
	`burnRate` int,
	`runway` int,
	`confidenceScore` int,
	`forecastData` text,
	`aiInsights` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `cashFlowForecasts_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `kpiSnapshots` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`clientId` int NOT NULL,
	`snapshotDate` timestamp NOT NULL,
	`period` enum('daily','weekly','monthly','quarterly','yearly') NOT NULL,
	`netProfitMargin` int,
	`cashRunwayMonths` int,
	`operatingExpenseRatio` int,
	`revenueGrowthRate` int,
	`ownerPayCapacity` int,
	`taxExposureScore` int,
	`financialHealthScore` int,
	`totalRevenue` int,
	`totalExpenses` int,
	`netIncome` int,
	`cashBalance` int,
	`avgMonthlyExpenses` int,
	`estimatedTaxLiability` int,
	`taxReserve` int,
	`reinvestmentBuffer` int,
	`aiInsights` text,
	`warnings` text,
	`recommendations` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `kpiSnapshots_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `reconciliations` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`clientId` int NOT NULL,
	`bankConnectionId` int NOT NULL,
	`accountId` int NOT NULL,
	`periodStart` timestamp NOT NULL,
	`periodEnd` timestamp NOT NULL,
	`statementBalance` int NOT NULL,
	`bookBalance` int NOT NULL,
	`difference` int NOT NULL,
	`status` enum('in_progress','completed','discrepancy') NOT NULL DEFAULT 'in_progress',
	`reconciledTransactions` text,
	`unreconciledTransactions` text,
	`notes` text,
	`reconciledBy` int,
	`reconciledAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `reconciliations_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `accounts` ADD CONSTRAINT `accounts_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `accounts` ADD CONSTRAINT `accounts_clientId_clients_id_fk` FOREIGN KEY (`clientId`) REFERENCES `clients`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `accounts` ADD CONSTRAINT `accounts_parentAccountId_accounts_id_fk` FOREIGN KEY (`parentAccountId`) REFERENCES `accounts`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `aiLearningData` ADD CONSTRAINT `aiLearningData_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `aiLearningData` ADD CONSTRAINT `aiLearningData_clientId_clients_id_fk` FOREIGN KEY (`clientId`) REFERENCES `clients`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `aiLearningData` ADD CONSTRAINT `aiLearningData_transactionId_bookkeepingTransactions_id_fk` FOREIGN KEY (`transactionId`) REFERENCES `bookkeepingTransactions`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `aiLearningData` ADD CONSTRAINT `aiLearningData_correctedAccountId_accounts_id_fk` FOREIGN KEY (`correctedAccountId`) REFERENCES `accounts`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `bankConnections` ADD CONSTRAINT `bankConnections_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `bankConnections` ADD CONSTRAINT `bankConnections_clientId_clients_id_fk` FOREIGN KEY (`clientId`) REFERENCES `clients`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `bankConnections` ADD CONSTRAINT `bankConnections_accountId_accounts_id_fk` FOREIGN KEY (`accountId`) REFERENCES `accounts`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `bookkeepingTransactions` ADD CONSTRAINT `bookkeepingTransactions_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `bookkeepingTransactions` ADD CONSTRAINT `bookkeepingTransactions_clientId_clients_id_fk` FOREIGN KEY (`clientId`) REFERENCES `clients`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `bookkeepingTransactions` ADD CONSTRAINT `bookkeepingTransactions_bankConnectionId_bankConnections_id_fk` FOREIGN KEY (`bankConnectionId`) REFERENCES `bankConnections`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `bookkeepingTransactions` ADD CONSTRAINT `bookkeepingTransactions_documentId_documents_id_fk` FOREIGN KEY (`documentId`) REFERENCES `documents`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `bookkeepingTransactions` ADD CONSTRAINT `bookkeepingTransactions_debitAccountId_accounts_id_fk` FOREIGN KEY (`debitAccountId`) REFERENCES `accounts`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `bookkeepingTransactions` ADD CONSTRAINT `bookkeepingTransactions_creditAccountId_accounts_id_fk` FOREIGN KEY (`creditAccountId`) REFERENCES `accounts`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `cashFlowForecasts` ADD CONSTRAINT `cashFlowForecasts_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `cashFlowForecasts` ADD CONSTRAINT `cashFlowForecasts_clientId_clients_id_fk` FOREIGN KEY (`clientId`) REFERENCES `clients`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `kpiSnapshots` ADD CONSTRAINT `kpiSnapshots_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `kpiSnapshots` ADD CONSTRAINT `kpiSnapshots_clientId_clients_id_fk` FOREIGN KEY (`clientId`) REFERENCES `clients`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `reconciliations` ADD CONSTRAINT `reconciliations_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `reconciliations` ADD CONSTRAINT `reconciliations_clientId_clients_id_fk` FOREIGN KEY (`clientId`) REFERENCES `clients`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `reconciliations` ADD CONSTRAINT `reconciliations_bankConnectionId_bankConnections_id_fk` FOREIGN KEY (`bankConnectionId`) REFERENCES `bankConnections`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `reconciliations` ADD CONSTRAINT `reconciliations_accountId_accounts_id_fk` FOREIGN KEY (`accountId`) REFERENCES `accounts`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `reconciliations` ADD CONSTRAINT `reconciliations_reconciledBy_users_id_fk` FOREIGN KEY (`reconciledBy`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;