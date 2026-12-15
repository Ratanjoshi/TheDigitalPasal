-- nirvana-clothing schema + seed data
-- Import via cPanel phpMyAdmin -> servecaf_clothing -> Import
-- Generated: 2026-06-09T11:26:33.950Z
-- Default login: superadmin / admin  (password: check with your team — bcrypt hash in seeders)

SET NAMES utf8mb4;

SET FOREIGN_KEY_CHECKS = 0;

CREATE TABLE IF NOT EXISTS `SequelizeMeta` (
  `name` VARCHAR(255) NOT NULL PRIMARY KEY
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS `roles` (`id` INTEGER NOT NULL auto_increment , `title` VARCHAR(255), `description` VARCHAR(255), `isActive` TINYINT(1) DEFAULT 1, `isDeleted` TINYINT(1) DEFAULT 0, `roleType` ENUM('developer', 'admin', 'user', 'other') DEFAULT 'admin', `createdAt` DATETIME, `updatedAt` DATETIME, PRIMARY KEY (`id`)) ENGINE=InnoDB;

INSERT IGNORE INTO `SequelizeMeta` (`name`) VALUES ('20240527144457-create-roles.js');

CREATE TABLE IF NOT EXISTS `users` (`id` INTEGER NOT NULL auto_increment , `username` VARCHAR(255), `firstName` VARCHAR(255), `lastName` VARCHAR(255), `email` VARCHAR(255) NOT NULL, `password` VARCHAR(255), `imageUrl` VARCHAR(255), `gender` ENUM('male', 'female', 'other'), `supervisorId` INTEGER, `addedBy` INTEGER, `isActive` TINYINT(1) DEFAULT 1, `mobileNo` VARCHAR(255) NOT NULL, `mobilePrefix` VARCHAR(255) NOT NULL, `otp` INTEGER, `roleId` INTEGER NOT NULL, `updatedBy` INTEGER, `isDeleted` TINYINT(1) DEFAULT 0, `deletedAt` DATETIME, `createdAt` DATETIME NOT NULL, `updatedAt` DATETIME NOT NULL, PRIMARY KEY (`id`), FOREIGN KEY (`supervisorId`) REFERENCES `users` (`id`), FOREIGN KEY (`addedBy`) REFERENCES `users` (`id`), FOREIGN KEY (`roleId`) REFERENCES `roles` (`id`), FOREIGN KEY (`updatedBy`) REFERENCES `users` (`id`)) ENGINE=InnoDB;

INSERT IGNORE INTO `SequelizeMeta` (`name`) VALUES ('20240527144509-create-users.js');

CREATE TABLE IF NOT EXISTS `session_logs` (`id` INTEGER NOT NULL auto_increment , `userId` INTEGER NOT NULL, `ipAddress` VARCHAR(255) NOT NULL, `login` DATETIME NOT NULL, `logout` DATETIME, `userAgent` VARCHAR(255), PRIMARY KEY (`id`), FOREIGN KEY (`userId`) REFERENCES `users` (`id`)) ENGINE=InnoDB;

INSERT IGNORE INTO `SequelizeMeta` (`name`) VALUES ('20240527144523-create-session-logs.js');

CREATE TABLE IF NOT EXISTS `role_menus` (`id` INTEGER NOT NULL auto_increment , `isDeleted` TINYINT(1) DEFAULT 0, `title` VARCHAR(255) NOT NULL, `key` VARCHAR(255) NOT NULL, `createdAt` DATETIME NOT NULL, `updatedAt` DATETIME NOT NULL, PRIMARY KEY (`id`)) ENGINE=InnoDB;

INSERT IGNORE INTO `SequelizeMeta` (`name`) VALUES ('20240527144531-create-role-menus.js');

CREATE TABLE IF NOT EXISTS `role_menu_actions` (`id` INTEGER NOT NULL auto_increment , `isDeleted` TINYINT(1) DEFAULT 0, `title` VARCHAR(255) NOT NULL, `list` VARCHAR(255), `clientPath` VARCHAR(255), `serverPath` VARCHAR(255), `requestMethod` ENUM('GET', 'POST', 'PUT', 'PATCH', 'DELETE', ''), `key` VARCHAR(255) NOT NULL, `roleMenuId` INTEGER NOT NULL, `createdAt` DATETIME NOT NULL, `updatedAt` DATETIME NOT NULL, PRIMARY KEY (`id`), FOREIGN KEY (`roleMenuId`) REFERENCES `role_menus` (`id`)) ENGINE=InnoDB;

INSERT IGNORE INTO `SequelizeMeta` (`name`) VALUES ('20240527144542-create-role-menu-actions.js');

CREATE TABLE IF NOT EXISTS `role_actions` (`id` INTEGER NOT NULL auto_increment , `requiredApproval` TINYINT(1) DEFAULT 0, `isDeleted` TINYINT(1) DEFAULT 0, `roleId` INTEGER NOT NULL, `roleMenuActionId` INTEGER, `createdBy` INTEGER, `editedBy` INTEGER, `createdAt` DATETIME NOT NULL, `updatedAt` DATETIME NOT NULL, PRIMARY KEY (`id`), FOREIGN KEY (`roleId`) REFERENCES `roles` (`id`), FOREIGN KEY (`roleMenuActionId`) REFERENCES `role_menu_actions` (`id`)) ENGINE=InnoDB;

INSERT IGNORE INTO `SequelizeMeta` (`name`) VALUES ('20240527144553-create-role-actions.js');

CREATE TABLE IF NOT EXISTS `ActionRequests` (`id` INTEGER NOT NULL auto_increment , `userId` INTEGER NOT NULL, `requestedAction` VARCHAR(255) NOT NULL, `endpoint` VARCHAR(255) NOT NULL, `method` VARCHAR(255) NOT NULL, `params` JSON, `query` JSON, `requestBody` JSON, `status` ENUM('Pending', 'Approved', 'Rejected') NOT NULL DEFAULT 'Pending', `createdAt` DATETIME NOT NULL, `updatedAt` DATETIME NOT NULL, PRIMARY KEY (`id`), FOREIGN KEY (`userId`) REFERENCES `users` (`id`) ON DELETE CASCADE) ENGINE=InnoDB;

CREATE INDEX IF NOT EXISTS `action_requests_status` ON `ActionRequests` (`status`);

CREATE INDEX IF NOT EXISTS `action_requests_user_id` ON `ActionRequests` (`userId`);

INSERT IGNORE INTO `SequelizeMeta` (`name`) VALUES ('20241119093030-create-action-requests.js');

CREATE TABLE IF NOT EXISTS `ApprovalLogs` (`id` INTEGER NOT NULL auto_increment , `requestId` INTEGER NOT NULL, `approvedById` INTEGER NOT NULL, `actionTaken` VARCHAR(255) NOT NULL, `comments` VARCHAR(255), `createdAt` DATETIME NOT NULL, PRIMARY KEY (`id`), FOREIGN KEY (`requestId`) REFERENCES `ActionRequests` (`id`) ON DELETE CASCADE, FOREIGN KEY (`approvedById`) REFERENCES `users` (`id`) ON DELETE CASCADE) ENGINE=InnoDB;

CREATE INDEX IF NOT EXISTS `approval_logs_request_id` ON `ApprovalLogs` (`requestId`);

CREATE INDEX IF NOT EXISTS `approval_logs_approved_by_id` ON `ApprovalLogs` (`approvedById`);

INSERT IGNORE INTO `SequelizeMeta` (`name`) VALUES ('20241119093156-create-approval-logs.js');

CREATE TABLE IF NOT EXISTS `media_categories` (`id` INTEGER NOT NULL auto_increment , `name` VARCHAR(255) NOT NULL, `slug` VARCHAR(255) NOT NULL, `createdBy` INTEGER, `updatedBy` INTEGER, `createdAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, `updatedAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP, PRIMARY KEY (`id`), FOREIGN KEY (`createdBy`) REFERENCES `users` (`id`), FOREIGN KEY (`updatedBy`) REFERENCES `users` (`id`)) ENGINE=InnoDB;

INSERT IGNORE INTO `SequelizeMeta` (`name`) VALUES ('20241202060245-create-media-category.js');

CREATE TABLE IF NOT EXISTS `media` (`id` INTEGER NOT NULL auto_increment , `name` VARCHAR(255), `path` VARCHAR(255), `caption` VARCHAR(255), `description` VARCHAR(255), `sizeInBytes` VARCHAR(10), `mimeType` VARCHAR(255), `height` INTEGER, `width` INTEGER, `mediaCategoryId` INTEGER, `createdBy` INTEGER, `updatedBy` INTEGER, `isDeleted` VARCHAR(255) DEFAULT 0, `createdAt` DATETIME NOT NULL, `updatedAt` DATETIME NOT NULL, PRIMARY KEY (`id`), FOREIGN KEY (`mediaCategoryId`) REFERENCES `media_categories` (`id`), FOREIGN KEY (`createdBy`) REFERENCES `users` (`id`), FOREIGN KEY (`updatedBy`) REFERENCES `users` (`id`)) ENGINE=InnoDB;

INSERT IGNORE INTO `SequelizeMeta` (`name`) VALUES ('20241202060256-create-media.js');

CREATE TABLE IF NOT EXISTS `settings` (`id` INTEGER NOT NULL auto_increment , `brand_name` VARCHAR(255), `email` VARCHAR(255), `primary_phone` VARCHAR(255), `secondary_phone` VARCHAR(255), `fav_icon` VARCHAR(255), `mapUrl` TEXT, `brandingImage` VARCHAR(255), `brandingFooterImage` VARCHAR(255), `address` VARCHAR(255), `footer_desc` TEXT, `google_analytics` VARCHAR(255), `primaryColor` VARCHAR(255), `openingBalance` DECIMAL, `pan_vat_number` VARCHAR(255), `createdAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, `updatedAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, PRIMARY KEY (`id`)) ENGINE=InnoDB;

INSERT IGNORE INTO `SequelizeMeta` (`name`) VALUES ('20241204091155-create-setting-table.js');

CREATE TABLE IF NOT EXISTS `socials` (`id` INTEGER NOT NULL auto_increment , `social_title` VARCHAR(255) NOT NULL, `social_url` VARCHAR(255) NOT NULL, `fav_icon` VARCHAR(255), `settingId` INTEGER NOT NULL, `createdAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, `updatedAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, PRIMARY KEY (`id`), FOREIGN KEY (`settingId`) REFERENCES `settings` (`id`) ON DELETE CASCADE ON UPDATE CASCADE) ENGINE=InnoDB;

INSERT IGNORE INTO `SequelizeMeta` (`name`) VALUES ('20241204091200-create-socials.js');

CREATE TABLE IF NOT EXISTS `seo` (`id` INTEGER NOT NULL auto_increment , `title` VARCHAR(255) NOT NULL, `description` TEXT NOT NULL, `pageName` VARCHAR(255) NOT NULL UNIQUE, `author` VARCHAR(255) NOT NULL, `keywords` JSON NOT NULL, `og_title` VARCHAR(255) NOT NULL, `og_description` VARCHAR(255) NOT NULL, `createdAt` DATETIME NOT NULL, `updatedAt` DATETIME NOT NULL, PRIMARY KEY (`id`)) ENGINE=InnoDB;

INSERT IGNORE INTO `SequelizeMeta` (`name`) VALUES ('20241205061702-create-seo.js');

CREATE TABLE IF NOT EXISTS `faqs` (`id` INTEGER NOT NULL auto_increment , `question` VARCHAR(255) NOT NULL, `answer` VARCHAR(255) NOT NULL, `pathName` VARCHAR(255) NOT NULL, `pathLink` VARCHAR(255) NOT NULL, `createdAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, `updatedAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP, PRIMARY KEY (`id`)) ENGINE=InnoDB;

INSERT IGNORE INTO `SequelizeMeta` (`name`) VALUES ('20250123071234-create-faq.js');

CREATE TABLE IF NOT EXISTS `notifications` (`id` INTEGER NOT NULL auto_increment , `userId` INTEGER NOT NULL, `requestId` INTEGER NOT NULL, `senderId` INTEGER, `message` VARCHAR(255) NOT NULL, `type` ENUM('Approval_Request', 'Approved', 'Rejected') NOT NULL, `isRead` TINYINT(1) DEFAULT 0, `createdAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, `updatedAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, PRIMARY KEY (`id`), FOREIGN KEY (`userId`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE, FOREIGN KEY (`senderId`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE) ENGINE=InnoDB;

INSERT IGNORE INTO `SequelizeMeta` (`name`) VALUES ('20250214062041-create-notifications.js');

CREATE TABLE IF NOT EXISTS `email_templates` (`id` INTEGER NOT NULL auto_increment , `templateName` VARCHAR(255) NOT NULL, `templateKey` VARCHAR(255) NOT NULL, `activeTemplateId` INTEGER, `variables` JSON, `subject` VARCHAR(255) NOT NULL, `alternateText` VARCHAR(255), `body` TEXT NOT NULL, `createdAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, `updatedAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP, PRIMARY KEY (`id`)) ENGINE=InnoDB;

INSERT IGNORE INTO `SequelizeMeta` (`name`) VALUES ('20250219060436-create-email-template.js');

CREATE TABLE IF NOT EXISTS `active_templates` (`id` INTEGER NOT NULL auto_increment , `actionKey` VARCHAR(255) NOT NULL UNIQUE, `templateId` INTEGER NOT NULL, `createdAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, `updatedAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP, PRIMARY KEY (`id`), FOREIGN KEY (`templateId`) REFERENCES `email_templates` (`id`) ON DELETE CASCADE ON UPDATE CASCADE) ENGINE=InnoDB;

INSERT IGNORE INTO `SequelizeMeta` (`name`) VALUES ('20250219060510-create-active-template.js');

CREATE TABLE IF NOT EXISTS `smtp` (`id` INTEGER NOT NULL auto_increment , `username` VARCHAR(255) NOT NULL UNIQUE, `passkey` VARCHAR(255) NOT NULL, `host` VARCHAR(255) NOT NULL, `port` INTEGER NOT NULL, `secure` TINYINT(1) NOT NULL DEFAULT 0, `createdAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, `updatedAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP, PRIMARY KEY (`id`)) ENGINE=InnoDB;

INSERT IGNORE INTO `SequelizeMeta` (`name`) VALUES ('20250224091258-create-smtp.js');

CREATE TABLE IF NOT EXISTS `product_categories` (`id` INTEGER NOT NULL auto_increment , `name` VARCHAR(255) NOT NULL, `slug` VARCHAR(255) NOT NULL UNIQUE, `imageUrl` VARCHAR(255), `imageUrlSecondary` VARCHAR(255), `description` TEXT, `order` INTEGER NOT NULL DEFAULT 0, `loyaltyRequired` INTEGER NOT NULL DEFAULT 0, `createdAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, `updatedAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP, PRIMARY KEY (`id`)) ENGINE=InnoDB;

INSERT IGNORE INTO `SequelizeMeta` (`name`) VALUES ('20250304095638-create-product-category.js');

CREATE TABLE IF NOT EXISTS `departments` (`id` INTEGER NOT NULL auto_increment , `name` VARCHAR(100) NOT NULL UNIQUE, `slug` VARCHAR(255) NOT NULL UNIQUE, `description` TEXT, `isActive` TINYINT(1) NOT NULL DEFAULT 1, `AvgPreparationTime` INTEGER, `displayOrder` INTEGER DEFAULT 0, `color` VARCHAR(7), `createdAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, `updatedAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP, PRIMARY KEY (`id`)) ENGINE=InnoDB;

INSERT IGNORE INTO `SequelizeMeta` (`name`) VALUES ('20250304095649-create-departments.js');

CREATE TABLE IF NOT EXISTS `products` (`id` INTEGER NOT NULL auto_increment , `productCategoryId` INTEGER NOT NULL, `departmentId` INTEGER, `productCode` VARCHAR(100) NOT NULL UNIQUE, `name` VARCHAR(255) NOT NULL, `slug` VARCHAR(255) NOT NULL, `alias` JSON, `description` TEXT, `quantity` INTEGER NOT NULL, `order` INTEGER NOT NULL DEFAULT 0, `price` DECIMAL(10,2), `stockStatus` ENUM('in_stock', 'out_of_stock', 'low_stock') DEFAULT 'in_stock', `reservedQuantity` INTEGER NOT NULL DEFAULT 0, `hasVariant` TINYINT(1) NOT NULL DEFAULT 0, `createdAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, `updatedAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP, PRIMARY KEY (`id`), FOREIGN KEY (`productCategoryId`) REFERENCES `product_categories` (`id`) ON DELETE CASCADE ON UPDATE CASCADE, FOREIGN KEY (`departmentId`) REFERENCES `departments` (`id`) ON DELETE SET NULL ON UPDATE CASCADE) ENGINE=InnoDB;

INSERT IGNORE INTO `SequelizeMeta` (`name`) VALUES ('20250304095650-create-product.js');

CREATE TABLE IF NOT EXISTS `product_variants` (`id` INTEGER NOT NULL auto_increment , `productId` INTEGER NOT NULL, `name` VARCHAR(255) NOT NULL, `description` TEXT, `price` FLOAT NOT NULL, `quantity` INTEGER NOT NULL, `createdAt` DATETIME NOT NULL, `updatedAt` DATETIME NOT NULL, PRIMARY KEY (`id`), FOREIGN KEY (`productId`) REFERENCES `products` (`id`) ON DELETE CASCADE ON UPDATE CASCADE) ENGINE=InnoDB;

INSERT IGNORE INTO `SequelizeMeta` (`name`) VALUES ('20250304095656-create-variant.js');

CREATE TABLE IF NOT EXISTS `product_variant_media` (`id` INTEGER NOT NULL auto_increment , `productVariantId` INTEGER NOT NULL, `imageUrl` VARCHAR(255) NOT NULL, `createdAt` DATETIME NOT NULL, `updatedAt` DATETIME NOT NULL, PRIMARY KEY (`id`), FOREIGN KEY (`productVariantId`) REFERENCES `product_variants` (`id`) ON DELETE CASCADE ON UPDATE CASCADE) ENGINE=InnoDB;

INSERT IGNORE INTO `SequelizeMeta` (`name`) VALUES ('20250306184541-create-product-variant-media.js');

CREATE TABLE IF NOT EXISTS `reviews` (`id` INTEGER NOT NULL auto_increment , `title` VARCHAR(255) NOT NULL, `author` VARCHAR(255) NOT NULL, `desc` TEXT NOT NULL, `rate` FLOAT NOT NULL, `is_published` TINYINT(1) DEFAULT 0, `createdAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, `updatedAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP, PRIMARY KEY (`id`)) ENGINE=InnoDB;

INSERT IGNORE INTO `SequelizeMeta` (`name`) VALUES ('20250317083436-create-review.js');

CREATE TABLE IF NOT EXISTS `pages` (`id` INTEGER NOT NULL auto_increment , `title` VARCHAR(255) NOT NULL, `slug` VARCHAR(255) NOT NULL UNIQUE, `header_title` VARCHAR(255), `page_description` VARCHAR(255), `og_image` VARCHAR(255), `og_description` VARCHAR(255), `meta_title` VARCHAR(255), `meta_description` VARCHAR(255), `meta_keywords` JSON, `createdAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, `updatedAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP, PRIMARY KEY (`id`)) ENGINE=InnoDB;

INSERT IGNORE INTO `SequelizeMeta` (`name`) VALUES ('20250317083455-create-pages.js');

CREATE TABLE IF NOT EXISTS `customers` (`id` INTEGER NOT NULL auto_increment , `firstName` VARCHAR(255), `lastName` VARCHAR(255), `email` VARCHAR(255) UNIQUE, `gender` ENUM('male', 'female', 'other'), `mobileNo` VARCHAR(255), `imageUrl` VARCHAR(255), `loyaltyPoints` INTEGER NOT NULL DEFAULT 0, `createdAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, `updatedAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP, PRIMARY KEY (`id`)) ENGINE=InnoDB;

INSERT IGNORE INTO `SequelizeMeta` (`name`) VALUES ('20250317083457-create-table-customer.js');

CREATE TABLE IF NOT EXISTS `contacts` (`id` INTEGER NOT NULL auto_increment , `full_name` VARCHAR(255) NOT NULL, `email` VARCHAR(255) NOT NULL, `subject` VARCHAR(255) NOT NULL, `message` TEXT NOT NULL, `createdAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, `updatedAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP, PRIMARY KEY (`id`)) ENGINE=InnoDB;

INSERT IGNORE INTO `SequelizeMeta` (`name`) VALUES ('20250407084017-create-contact.js');

CREATE TABLE IF NOT EXISTS `banners` (`id` INTEGER NOT NULL auto_increment , `name` VARCHAR(255) NOT NULL, `slug` VARCHAR(255) NOT NULL, `responsiveSettings` VARCHAR(255), `sliderSettings` VARCHAR(255), `video_url` VARCHAR(255), `createdAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, `updatedAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP, PRIMARY KEY (`id`)) ENGINE=InnoDB;

ALTER TABLE `banners` ADD UNIQUE INDEX `banner_slug_index` (`slug`);

INSERT IGNORE INTO `SequelizeMeta` (`name`) VALUES ('20250603045303-create-banner.js');

CREATE TABLE IF NOT EXISTS `banner_items` (`id` INTEGER NOT NULL auto_increment , `bannerId` INTEGER NOT NULL, `image` VARCHAR(255) NOT NULL, `caption` VARCHAR(255), `captionCSS` TEXT, `title` VARCHAR(255), `titleCSS` TEXT, `subTitle` VARCHAR(255), `subTitleCSS` TEXT, `primaryButton` VARCHAR(255), `primaryButtonUrl` VARCHAR(255), `secondaryButton` VARCHAR(255), `secondaryButtonUrl` VARCHAR(255), `createdAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, `updatedAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP, PRIMARY KEY (`id`), FOREIGN KEY (`bannerId`) REFERENCES `banners` (`id`) ON DELETE CASCADE ON UPDATE CASCADE) ENGINE=InnoDB;

INSERT IGNORE INTO `SequelizeMeta` (`name`) VALUES ('20250603045304-create-banner-items.js');

CREATE TABLE IF NOT EXISTS `floors` (`id` INTEGER NOT NULL auto_increment , `floorNo` VARCHAR(255) NOT NULL, `name` VARCHAR(255) NOT NULL, `description` TEXT, `isActive` TINYINT(1) DEFAULT 1, `createdAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, `updatedAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP, PRIMARY KEY (`id`)) ENGINE=InnoDB;

INSERT IGNORE INTO `SequelizeMeta` (`name`) VALUES ('20250603045306-create-floor.js');

CREATE TABLE IF NOT EXISTS `tables` (`id` INTEGER NOT NULL auto_increment , `floorId` INTEGER NOT NULL, `sessionId` CHAR(36) BINARY UNIQUE, `tableNo` VARCHAR(255) NOT NULL, `type` ENUM('indoor', 'outdoor', 'vip', 'regular') NOT NULL DEFAULT 'regular', `capacity` INTEGER NOT NULL DEFAULT 4, `status` ENUM('available', 'occupied', 'maintenance') NOT NULL DEFAULT 'available', `currentSessionId` CHAR(36) BINARY, `sessionStartTime` DATETIME, `createdAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, `updatedAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP, PRIMARY KEY (`id`), FOREIGN KEY (`floorId`) REFERENCES `floors` (`id`) ON DELETE CASCADE ON UPDATE CASCADE) ENGINE=InnoDB;

INSERT IGNORE INTO `SequelizeMeta` (`name`) VALUES ('20250603045308-create-table.js');

CREATE TABLE IF NOT EXISTS `orders` (`id` INTEGER NOT NULL auto_increment , `tableId` INTEGER, `customerId` INTEGER, `sessionId` CHAR(36) BINARY, `status` ENUM('pending', 'preparing', 'prepared', 'completed', 'cancelled') DEFAULT 'pending', `paymentStatus` ENUM('pending', 'paid', 'failed', 'partially_paid') DEFAULT 'pending', `paymentMethods` JSON, `saleType` ENUM('in_store', 'pickup') NOT NULL DEFAULT 'in_store', `isGuestOrder` TINYINT(1) DEFAULT 0, `orderNumber` CHAR(36) BINARY UNIQUE, `totalAmount` DECIMAL(10,2) NOT NULL DEFAULT 0, `payableAmount` DECIMAL(10,2) NOT NULL DEFAULT 0, `saleNote` TEXT, `estimatedTime` INTEGER, `saleDate` DATETIME NOT NULL, `saleCompletedAt` DATETIME, `customerName` VARCHAR(255), `createdAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, `updatedAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP, PRIMARY KEY (`id`), FOREIGN KEY (`tableId`) REFERENCES `tables` (`id`) ON DELETE SET NULL, FOREIGN KEY (`customerId`) REFERENCES `customers` (`id`) ON DELETE SET NULL) ENGINE=InnoDB;

INSERT IGNORE INTO `SequelizeMeta` (`name`) VALUES ('20250603045309-create-order.js');

CREATE TABLE IF NOT EXISTS `open_items` (`id` INTEGER NOT NULL auto_increment , `name` VARCHAR(255) NOT NULL, `alias` JSON, `description` TEXT, `quantity` INTEGER NOT NULL, `price` DECIMAL(10,2), `departmentId` INTEGER NOT NULL, `stockStatus` ENUM('in_stock', 'out_of_stock', 'low_stock') DEFAULT 'in_stock', `createdAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, `updatedAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP, PRIMARY KEY (`id`), FOREIGN KEY (`departmentId`) REFERENCES `departments` (`id`) ON DELETE RESTRICT) ENGINE=InnoDB;

INSERT IGNORE INTO `SequelizeMeta` (`name`) VALUES ('20250603045311-create-open-items.js');

CREATE TABLE IF NOT EXISTS `kots` (`id` INTEGER NOT NULL auto_increment , `orderId` INTEGER NOT NULL, `departmentId` INTEGER NOT NULL, `kotNumber` INTEGER NOT NULL, `status` ENUM('pending', 'preparing', 'ready', 'completed', 'cancelled') DEFAULT 'pending', `createdAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, `updatedAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP, PRIMARY KEY (`id`), FOREIGN KEY (`orderId`) REFERENCES `orders` (`id`) ON DELETE CASCADE, FOREIGN KEY (`departmentId`) REFERENCES `departments` (`id`) ON DELETE RESTRICT) ENGINE=InnoDB;

INSERT IGNORE INTO `SequelizeMeta` (`name`) VALUES ('20250603045325-create-kot.js');

CREATE TABLE IF NOT EXISTS `addons` (`id` INTEGER auto_increment , `name` VARCHAR(255) NOT NULL, `price` DECIMAL(10,2) NOT NULL, `imageUrl` VARCHAR(255) NOT NULL, `createdAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, `updatedAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP, `deletedAt` DATETIME, PRIMARY KEY (`id`)) ENGINE=InnoDB;

INSERT IGNORE INTO `SequelizeMeta` (`name`) VALUES ('20250603045350-create-addons.js');

CREATE TABLE IF NOT EXISTS `order_items` (`id` INTEGER NOT NULL auto_increment , `orderId` INTEGER NOT NULL, `productId` INTEGER, `openItemId` INTEGER, `departmentId` INTEGER, `parentOrderItemId` INTEGER, `addonId` INTEGER, `isAddon` TINYINT(1) NOT NULL DEFAULT 0, `quantity` INTEGER NOT NULL DEFAULT 1, `kotId` INTEGER, `price` DECIMAL(10,2) NOT NULL, `subtotal` DECIMAL(10,2) NOT NULL DEFAULT 0, `discount` DECIMAL(10,2) DEFAULT 0, `specialInstructions` TEXT, `status` ENUM('pending', 'preparing', 'ready', 'served', 'completed', 'cancelled') DEFAULT 'pending', `createdAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, `updatedAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP, PRIMARY KEY (`id`), FOREIGN KEY (`orderId`) REFERENCES `orders` (`id`) ON DELETE CASCADE, FOREIGN KEY (`productId`) REFERENCES `products` (`id`) ON DELETE SET NULL, FOREIGN KEY (`openItemId`) REFERENCES `open_items` (`id`) ON DELETE SET NULL, FOREIGN KEY (`departmentId`) REFERENCES `departments` (`id`) ON DELETE SET NULL, FOREIGN KEY (`parentOrderItemId`) REFERENCES `order_items` (`id`) ON DELETE CASCADE, FOREIGN KEY (`addonId`) REFERENCES `addons` (`id`) ON DELETE SET NULL, FOREIGN KEY (`kotId`) REFERENCES `kots` (`id`) ON DELETE RESTRICT) ENGINE=InnoDB;

CREATE INDEX IF NOT EXISTS `order_items_orderId_productId_idx` ON `order_items` (`orderId`, `productId`);

CREATE INDEX IF NOT EXISTS `order_items_orderId_openItemId_idx` ON `order_items` (`orderId`, `openItemId`);

CREATE INDEX IF NOT EXISTS `order_items_kot_id` ON `order_items` (`kotId`);

CREATE INDEX IF NOT EXISTS `order_items_parent_order_item_id` ON `order_items` (`parentOrderItemId`);

CREATE INDEX IF NOT EXISTS `order_items_addon_id` ON `order_items` (`addonId`);

CREATE INDEX IF NOT EXISTS `order_items_is_addon` ON `order_items` (`isAddon`);

INSERT IGNORE INTO `SequelizeMeta` (`name`) VALUES ('20250603045401-create-order-items.js');

CREATE TABLE IF NOT EXISTS `accounts` (`id` INTEGER NOT NULL auto_increment , `name` VARCHAR(255) NOT NULL, `accountType` ENUM('cash', 'bank', 'wallet') NOT NULL DEFAULT 'cash', `openingBalance` DECIMAL(12,2) NOT NULL DEFAULT 0, `currentBalance` DECIMAL(12,2) NOT NULL DEFAULT 0, `status` ENUM('active', 'inactive') NOT NULL DEFAULT 'active', `isDefault` TINYINT(1) NOT NULL DEFAULT 0, `description` TEXT, `createdAt` DATETIME NOT NULL, `updatedAt` DATETIME NOT NULL, PRIMARY KEY (`id`)) ENGINE=InnoDB;

CREATE INDEX IF NOT EXISTS `accounts_account_type` ON `accounts` (`accountType`);

INSERT IGNORE INTO `SequelizeMeta` (`name`) VALUES ('20250902092518-create-account.js');

CREATE TABLE IF NOT EXISTS `bank_accounts` (`accountId` INTEGER NOT NULL , `bankAccountNumber` VARCHAR(255) NOT NULL UNIQUE, `staticQrUrl` VARCHAR(255), `createdAt` DATETIME NOT NULL, `updatedAt` DATETIME NOT NULL, PRIMARY KEY (`accountId`), FOREIGN KEY (`accountId`) REFERENCES `accounts` (`id`) ON DELETE CASCADE) ENGINE=InnoDB;

INSERT IGNORE INTO `SequelizeMeta` (`name`) VALUES ('20250902092845-create-bank-account.js');

CREATE TABLE IF NOT EXISTS `cash_accounts` (`accountId` INTEGER NOT NULL , `createdAt` DATETIME NOT NULL, `updatedAt` DATETIME NOT NULL, PRIMARY KEY (`accountId`), FOREIGN KEY (`accountId`) REFERENCES `accounts` (`id`) ON DELETE CASCADE) ENGINE=InnoDB;

INSERT IGNORE INTO `SequelizeMeta` (`name`) VALUES ('20250902093148-create-cash-account.js');

CREATE TABLE IF NOT EXISTS `wallet_accounts` (`accountId` INTEGER NOT NULL , `walletId` VARCHAR(255) NOT NULL, `staticQrUrl` VARCHAR(255), `createdAt` DATETIME NOT NULL, `updatedAt` DATETIME NOT NULL, PRIMARY KEY (`accountId`), FOREIGN KEY (`accountId`) REFERENCES `accounts` (`id`) ON DELETE CASCADE) ENGINE=InnoDB;

INSERT IGNORE INTO `SequelizeMeta` (`name`) VALUES ('20250902093237-create-wallet-account.js');

CREATE TABLE IF NOT EXISTS `revenues` (`id` INTEGER NOT NULL auto_increment , `orderId` INTEGER, `accountId` INTEGER NOT NULL, `customerId` INTEGER, `cash_or_credit` ENUM('cash', 'credit') NOT NULL DEFAULT 'cash', `paymentMethod` ENUM('cash', 'card', 'online', 'cheque') NOT NULL DEFAULT 'cash', `amount` DECIMAL(12,2) NOT NULL, `remarks` TEXT, `userId` INTEGER NOT NULL, `paymentIntentId` INTEGER, `gatewayReference` VARCHAR(128), `createdAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, `updatedAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP, PRIMARY KEY (`id`), FOREIGN KEY (`orderId`) REFERENCES `orders` (`id`) ON DELETE CASCADE, FOREIGN KEY (`accountId`) REFERENCES `accounts` (`id`) ON DELETE CASCADE, FOREIGN KEY (`customerId`) REFERENCES `customers` (`id`) ON DELETE SET NULL, FOREIGN KEY (`userId`) REFERENCES `users` (`id`)) ENGINE=InnoDB;

CREATE INDEX IF NOT EXISTS `revenues_account_id` ON `revenues` (`accountId`);

CREATE INDEX IF NOT EXISTS `revenues_customer_id` ON `revenues` (`customerId`);

CREATE INDEX IF NOT EXISTS `revenues_order_id` ON `revenues` (`orderId`);

CREATE INDEX IF NOT EXISTS `revenues_payment_intent_id` ON `revenues` (`paymentIntentId`);

INSERT IGNORE INTO `SequelizeMeta` (`name`) VALUES ('20250902093749-create-revenue.js');

CREATE TABLE IF NOT EXISTS `transfers` (`id` INTEGER NOT NULL auto_increment , `fromAccountId` INTEGER NOT NULL, `toAccountId` INTEGER NOT NULL, `userId` INTEGER NOT NULL, `amount` DECIMAL(12,2) NOT NULL, `remarks` TEXT, `transferDate` DATETIME NOT NULL, `createdAt` DATETIME NOT NULL, `updatedAt` DATETIME NOT NULL, PRIMARY KEY (`id`), FOREIGN KEY (`fromAccountId`) REFERENCES `accounts` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE, FOREIGN KEY (`toAccountId`) REFERENCES `accounts` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE, FOREIGN KEY (`userId`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE) ENGINE=InnoDB;

CREATE INDEX IF NOT EXISTS `transfers_from_account_id` ON `transfers` (`fromAccountId`);

CREATE INDEX IF NOT EXISTS `transfers_to_account_id` ON `transfers` (`toAccountId`);

CREATE INDEX IF NOT EXISTS `transfers_user_id` ON `transfers` (`userId`);

INSERT IGNORE INTO `SequelizeMeta` (`name`) VALUES ('20250904103951-create-transfer.js');

CREATE TABLE IF NOT EXISTS `product_media` (`id` INTEGER NOT NULL auto_increment , `productId` INTEGER, `imageUrl` VARCHAR(255) NOT NULL, `createdAt` DATETIME NOT NULL, `updatedAt` DATETIME NOT NULL, PRIMARY KEY (`id`), FOREIGN KEY (`productId`) REFERENCES `products` (`id`) ON DELETE CASCADE ON UPDATE CASCADE) ENGINE=InnoDB;

INSERT IGNORE INTO `SequelizeMeta` (`name`) VALUES ('20250910062052-create-product-media.js');

CREATE TABLE IF NOT EXISTS `suppliers` (`id` INTEGER NOT NULL auto_increment , `name` VARCHAR(255) NOT NULL, `supplier_code` VARCHAR(255) NOT NULL UNIQUE, `address` TEXT, `contact_number` VARCHAR(20) NOT NULL, `email` VARCHAR(255), `pan_vat_number` VARCHAR(255), `contact_person` VARCHAR(255), `slug` VARCHAR(255) UNIQUE, `createdAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, `updatedAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP, PRIMARY KEY (`id`)) ENGINE=InnoDB;

INSERT IGNORE INTO `SequelizeMeta` (`name`) VALUES ('20250911100001-create-supplier.js');

CREATE TABLE IF NOT EXISTS `purchase_categories` (`id` INTEGER NOT NULL auto_increment , `name` VARCHAR(255) NOT NULL UNIQUE, `description` TEXT, `isActive` TINYINT(1) NOT NULL DEFAULT 1, `createdAt` DATETIME NOT NULL, `updatedAt` DATETIME NOT NULL, PRIMARY KEY (`id`)) ENGINE=InnoDB;

INSERT IGNORE INTO `SequelizeMeta` (`name`) VALUES ('20250911100008-create-purchase_category.js');

CREATE TABLE IF NOT EXISTS `purchases` (`id` INTEGER NOT NULL auto_increment , `supplierId` INTEGER NOT NULL, `invoiceDate` DATETIME, `invoiceNumber` VARCHAR(255), `paymentTerms` ENUM('cash', 'cheque', 'credit') NOT NULL, `accountId` INTEGER NOT NULL, `enteredByUserId` INTEGER NOT NULL, `discountAmount` DECIMAL(12,2) NOT NULL DEFAULT 0, `subtotal` DECIMAL(12,2) NOT NULL DEFAULT 0, `taxAmount` DECIMAL(12,2) NOT NULL DEFAULT 0, `totalAmount` DECIMAL(12,2) NOT NULL DEFAULT 0, `status` ENUM('draft', 'completed', 'cancelled') NOT NULL DEFAULT 'draft', `paymentDate` DATETIME, `notes` TEXT, `createdAt` DATETIME NOT NULL, `updatedAt` DATETIME NOT NULL, PRIMARY KEY (`id`), FOREIGN KEY (`supplierId`) REFERENCES `suppliers` (`id`), FOREIGN KEY (`accountId`) REFERENCES `accounts` (`id`), FOREIGN KEY (`enteredByUserId`) REFERENCES `users` (`id`)) ENGINE=InnoDB;

INSERT IGNORE INTO `SequelizeMeta` (`name`) VALUES ('20250911100048-create-purchase.js');

CREATE TABLE IF NOT EXISTS `purchase_items` (`id` INTEGER NOT NULL auto_increment , `purchaseId` INTEGER NOT NULL, `categoryId` INTEGER, `particulars` VARCHAR(255) NOT NULL, `quantity` DECIMAL(10,2) NOT NULL, `rate` DECIMAL(12,2) NOT NULL, `amount` DECIMAL(12,2) NOT NULL DEFAULT 0, `isTaxable` TINYINT(1) NOT NULL DEFAULT 1, `createdAt` DATETIME NOT NULL, `updatedAt` DATETIME NOT NULL, PRIMARY KEY (`id`), FOREIGN KEY (`purchaseId`) REFERENCES `purchases` (`id`), FOREIGN KEY (`categoryId`) REFERENCES `purchase_categories` (`id`)) ENGINE=InnoDB;

INSERT IGNORE INTO `SequelizeMeta` (`name`) VALUES ('20250911100054-create-purchase_item.js');

CREATE TABLE IF NOT EXISTS `expense_categories` (`id` INTEGER NOT NULL auto_increment , `name` VARCHAR(255) NOT NULL UNIQUE, `description` TEXT, `isActive` TINYINT(1) NOT NULL DEFAULT 1, `createdAt` DATETIME NOT NULL, `updatedAt` DATETIME NOT NULL, PRIMARY KEY (`id`)) ENGINE=InnoDB;

INSERT IGNORE INTO `SequelizeMeta` (`name`) VALUES ('20250912105910-create-expense_category.js');

CREATE TABLE IF NOT EXISTS `expenses` (`id` INTEGER NOT NULL auto_increment , `cash_or_credit` ENUM('cash', 'credit') NOT NULL DEFAULT 'cash', `paymentMethod` ENUM('cash', 'card', 'online') NOT NULL DEFAULT 'cash', `amount` DECIMAL(10,2) NOT NULL DEFAULT 0, `remarks` TEXT, `categoryId` INTEGER, `userId` INTEGER NOT NULL, `accountId` INTEGER NOT NULL, `paymentAccountId` INTEGER, `supplierId` INTEGER, `paymentDate` DATETIME, `createdAt` DATETIME NOT NULL, `updatedAt` DATETIME NOT NULL, PRIMARY KEY (`id`), FOREIGN KEY (`categoryId`) REFERENCES `expense_categories` (`id`) ON DELETE SET NULL ON UPDATE CASCADE, FOREIGN KEY (`userId`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE, FOREIGN KEY (`accountId`) REFERENCES `accounts` (`id`) ON DELETE CASCADE ON UPDATE CASCADE, FOREIGN KEY (`paymentAccountId`) REFERENCES `accounts` (`id`) ON DELETE SET NULL ON UPDATE CASCADE, FOREIGN KEY (`supplierId`) REFERENCES `suppliers` (`id`) ON DELETE SET NULL ON UPDATE CASCADE) ENGINE=InnoDB;

INSERT IGNORE INTO `SequelizeMeta` (`name`) VALUES ('20250912110132-create-expense.js');

CREATE TABLE IF NOT EXISTS `account_permissions` (`id` INTEGER NOT NULL auto_increment , `userId` INTEGER NOT NULL, `accountId` INTEGER NOT NULL, `canView` TINYINT(1) NOT NULL DEFAULT 0, `canEdit` TINYINT(1) NOT NULL DEFAULT 0, `canDelete` TINYINT(1) NOT NULL DEFAULT 0, `createdAt` DATETIME NOT NULL, `updatedAt` DATETIME NOT NULL, PRIMARY KEY (`id`), FOREIGN KEY (`userId`) REFERENCES `users` (`id`) ON DELETE CASCADE, FOREIGN KEY (`accountId`) REFERENCES `accounts` (`id`) ON DELETE CASCADE) ENGINE=InnoDB;

ALTER TABLE `account_permissions` ADD UNIQUE INDEX `account_permissions_userId_accountId_unique` (`userId`, `accountId`);

INSERT IGNORE INTO `SequelizeMeta` (`name`) VALUES ('20250912110133-create-account_permission.js');

CREATE TABLE IF NOT EXISTS `transactions` (`id` INTEGER NOT NULL auto_increment , `accountId` INTEGER NOT NULL COMMENT 'The account for the transaction', `userId` INTEGER NOT NULL COMMENT 'The user who performed the transaction', `type` ENUM('deposit', 'withdraw') NOT NULL COMMENT 'Transaction type: deposit or withdraw', `amount` DECIMAL(12,2) NOT NULL COMMENT 'Transaction amount', `transactionDate` DATETIME NOT NULL COMMENT 'Date and time of transaction', `remarks` TEXT COMMENT 'Additional notes or reason for transaction', `createdAt` DATETIME NOT NULL, `updatedAt` DATETIME NOT NULL, PRIMARY KEY (`id`), FOREIGN KEY (`accountId`) REFERENCES `accounts` (`id`) ON DELETE RESTRICT, FOREIGN KEY (`userId`) REFERENCES `users` (`id`) ON DELETE RESTRICT) ENGINE=InnoDB;

CREATE INDEX IF NOT EXISTS `transactions_accountId_index` ON `transactions` (`accountId`);

CREATE INDEX IF NOT EXISTS `transactions_userId_index` ON `transactions` (`userId`);

CREATE INDEX IF NOT EXISTS `transactions_type_index` ON `transactions` (`type`);

CREATE INDEX IF NOT EXISTS `transactions_transactionDate_index` ON `transactions` (`transactionDate`);

INSERT IGNORE INTO `SequelizeMeta` (`name`) VALUES ('20250924165500-create-transaction.js');

CREATE TABLE IF NOT EXISTS `products_addons` (`id` INTEGER auto_increment , `productId` INTEGER NOT NULL, `addonId` INTEGER NOT NULL, `createdAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, `updatedAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP, PRIMARY KEY (`id`), FOREIGN KEY (`productId`) REFERENCES `products` (`id`) ON DELETE CASCADE ON UPDATE CASCADE, FOREIGN KEY (`addonId`) REFERENCES `addons` (`id`) ON DELETE CASCADE ON UPDATE CASCADE) ENGINE=InnoDB;

ALTER TABLE `products_addons` ADD CONSTRAINT `unique_product_addon` UNIQUE (`productId`, `addonId`);

INSERT IGNORE INTO `SequelizeMeta` (`name`) VALUES ('20251007050544-create-products-addons.js');

CREATE TABLE IF NOT EXISTS `open_item_media` (`id` INTEGER NOT NULL auto_increment , `openItemId` INTEGER, `imageUrl` VARCHAR(255) NOT NULL, `createdAt` DATETIME NOT NULL, `updatedAt` DATETIME NOT NULL, PRIMARY KEY (`id`), FOREIGN KEY (`openItemId`) REFERENCES `open_items` (`id`) ON DELETE CASCADE ON UPDATE CASCADE) ENGINE=InnoDB;

INSERT IGNORE INTO `SequelizeMeta` (`name`) VALUES ('20251017081805-create-openItem-media.js');

CREATE TABLE IF NOT EXISTS `payment_intents` (`id` INTEGER NOT NULL auto_increment , `orderId` INTEGER NOT NULL, `amount` DECIMAL(12,2) NOT NULL, `currency` VARCHAR(3) NOT NULL DEFAULT 'NPR', `merchantTxnRef` VARCHAR(64) NOT NULL UNIQUE, `gatewayTxnId` VARCHAR(128) UNIQUE, `status` ENUM('pending', 'paid', 'failed', 'expired', 'cancelled') NOT NULL DEFAULT 'pending', `qrPayload` TEXT, `qrImageUrl` TEXT, `expiresAt` DATETIME NOT NULL, `accountId` INTEGER, `userId` INTEGER NOT NULL, `attempt` INTEGER NOT NULL DEFAULT 1, `rawInitiateResponse` JSON, `rawConfirmPayload` JSON, `createdAt` DATETIME NOT NULL, `updatedAt` DATETIME NOT NULL, PRIMARY KEY (`id`), FOREIGN KEY (`orderId`) REFERENCES `orders` (`id`) ON DELETE CASCADE, FOREIGN KEY (`accountId`) REFERENCES `accounts` (`id`) ON DELETE SET NULL, FOREIGN KEY (`userId`) REFERENCES `users` (`id`) ON DELETE CASCADE) ENGINE=InnoDB;

CREATE INDEX IF NOT EXISTS `payment_intents_order_id` ON `payment_intents` (`orderId`);

CREATE INDEX IF NOT EXISTS `payment_intents_status` ON `payment_intents` (`status`);

CREATE INDEX IF NOT EXISTS `payment_intents_expires_at` ON `payment_intents` (`expiresAt`);

INSERT IGNORE INTO `SequelizeMeta` (`name`) VALUES ('20260601120000-create-payment-intents.js');

CREATE TABLE IF NOT EXISTS `SequelizeSeeders` (
  `name` VARCHAR(255) NOT NULL PRIMARY KEY
) ENGINE=InnoDB;

INSERT INTO `roles` (`title`, `roleType`, `createdAt`, `updatedAt`) VALUES
('Super Admin', 'developer', '2026-06-09 11:26:33', '2026-06-09 11:26:33'),
('Admin', 'admin', '2026-06-09 11:26:33', '2026-06-09 11:26:33');

INSERT IGNORE INTO `SequelizeSeeders` (`name`) VALUES ('20240516054716-demo-roles.js');

INSERT INTO `users` (`username`, `password`, `firstName`, `lastName`, `email`, `mobileNo`, `mobilePrefix`, `roleId`, `createdAt`, `updatedAt`) VALUES
('superadmin', '$2a$12$ecaL3fmZFsQmCzj.v73LDe3STxMyhBk0EJWOX2mNcf224hgj5mROe', 'Super', 'admin', 'superadmin@technirvana.com.np', '9800000000', '+977', 1, '2026-06-09 11:26:33', '2026-06-09 11:26:33'),
('admin', '$2a$12$ecaL3fmZFsQmCzj.v73LDe3STxMyhBk0EJWOX2mNcf224hgj5mROe', 'Admin', 'User', 'admin@technirvana.com.np', '9800000001', '+977', 2, '2026-06-09 11:26:33', '2026-06-09 11:26:33');

INSERT IGNORE INTO `SequelizeSeeders` (`name`) VALUES ('20240516054645-demo-user.js');

SET FOREIGN_KEY_CHECKS = 1;
