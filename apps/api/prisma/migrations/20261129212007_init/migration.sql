-- CreateEnum
CREATE TYPE "Role" AS ENUM ('seller', 'admin', 'buyer');

-- CreateEnum
CREATE TYPE "UserStatus" AS ENUM ('active', 'blocked');

-- CreateEnum
CREATE TYPE "ProductStatus" AS ENUM ('draft', 'pending', 'approved', 'rejected', 'archived');

-- CreateEnum
CREATE TYPE "ReviewStatus" AS ENUM ('pending', 'approved', 'rejected', 'hidden');

-- CreateEnum
CREATE TYPE "CartStatus" AS ENUM ('active', 'converted', 'abandoned');

-- CreateEnum
CREATE TYPE "DeliveryMethod" AS ENUM ('courier', 'pickup');

-- CreateEnum
CREATE TYPE "OrderStatus" AS ENUM ('pending', 'processing', 'shipped', 'out_of_delivery', 'completed', 'on_hold', 'cancelled', 'refunded');

-- CreateEnum
CREATE TYPE "OfferType" AS ENUM ('personalized', 'wishlist', 'abandoned_cart', 'category', 'new_customer', 'loyalty', 'bundle', 'limited_time');

-- CreateEnum
CREATE TYPE "DiscountType" AS ENUM ('percentage', 'fixed_amount');

-- CreateEnum
CREATE TYPE "OfferStatus" AS ENUM ('draft', 'published', 'disabled');

-- CreateEnum
CREATE TYPE "EventType" AS ENUM ('search', 'product_view', 'long_view', 'like', 'unlike', 'wishlist_add', 'wishlist_remove', 'cart_add', 'cart_remove', 'purchase', 'positive_review', 'negative_review', 'recommendation_impression', 'recommendation_click', 'recommendation_dismiss', 'recommendation_not_relevant', 'offer_impression', 'offer_click', 'offer_redeemed');

-- CreateEnum
CREATE TYPE "RecommendationMethod" AS ENUM ('popularity', 'content_based', 'collaborative', 'behavior_based', 'hybrid');

-- CreateEnum
CREATE TYPE "RecommendationSurface" AS ENUM ('home', 'catalog', 'search', 'similar_products', 'special_offers');

-- CreateEnum
CREATE TYPE "RunStatus" AS ENUM ('queued', 'running', 'completed', 'failed', 'cancelled');

-- CreateEnum
CREATE TYPE "EvaluationCohort" AS ENUM ('all_buyers', 'cold_start', 'active_buyers');

-- CreateEnum
CREATE TYPE "InventoryChangeType" AS ENUM ('initial', 'restock', 'purchase', 'cancellation', 'adjustment');

-- CreateTable
CREATE TABLE "user" (
    "id" SERIAL NOT NULL,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "name" VARCHAR(200) NOT NULL,
    "phone" TEXT,
    "role" "Role" NOT NULL DEFAULT 'buyer',
    "status" "UserStatus" NOT NULL DEFAULT 'active',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "user_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "address" (
    "id" SERIAL NOT NULL,
    "userId" INTEGER NOT NULL,
    "label" VARCHAR(100),
    "recipientName" VARCHAR(200) NOT NULL,
    "phone" VARCHAR(32) NOT NULL,
    "countryCode" CHAR(2) NOT NULL,
    "city" VARCHAR(100) NOT NULL,
    "addressLine" VARCHAR(300) NOT NULL,
    "postalCode" VARCHAR(20) NOT NULL,
    "isDefault" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "address_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "session" (
    "id" SERIAL NOT NULL,
    "userId" INTEGER NOT NULL,
    "refreshTokenHash" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "revokedAt" TIMESTAMP(3),
    "lastUsedAt" TIMESTAMP(3),
    "deviceId" TEXT,
    "userAgent" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "session_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "store" (
    "id" SERIAL NOT NULL,
    "ownerId" INTEGER NOT NULL,
    "name" VARCHAR(200) NOT NULL,
    "slug" TEXT NOT NULL,
    "description" TEXT,
    "logoUrl" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "settings" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "store_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "category" (
    "id" SERIAL NOT NULL,
    "title" VARCHAR(200) NOT NULL,
    "slug" TEXT NOT NULL,
    "parentId" INTEGER,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "category_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "product" (
    "id" SERIAL NOT NULL,
    "storeId" INTEGER NOT NULL,
    "title" VARCHAR(200) NOT NULL,
    "slug" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "characteristics" JSONB NOT NULL DEFAULT '{}',
    "status" "ProductStatus" NOT NULL DEFAULT 'draft',
    "moderationReason" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "product_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "product_category" (
    "productId" INTEGER NOT NULL,
    "categoryId" INTEGER NOT NULL,

    CONSTRAINT "product_category_pkey" PRIMARY KEY ("productId","categoryId")
);

-- CreateTable
CREATE TABLE "product_image" (
    "id" SERIAL NOT NULL,
    "productId" INTEGER NOT NULL,
    "url" TEXT NOT NULL,
    "altText" TEXT,
    "position" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "product_image_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "product_variant" (
    "id" SERIAL NOT NULL,
    "productId" INTEGER NOT NULL,
    "sku" TEXT NOT NULL,
    "options" JSONB NOT NULL DEFAULT '{}',
    "price" DECIMAL(12,2) NOT NULL,
    "currency" CHAR(3) NOT NULL DEFAULT 'UAH',
    "isDefault" BOOLEAN NOT NULL DEFAULT false,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "product_variant_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "inventory" (
    "variantId" INTEGER NOT NULL,
    "quantity" INTEGER NOT NULL DEFAULT 0,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "inventory_pkey" PRIMARY KEY ("variantId")
);

-- CreateTable
CREATE TABLE "inventory_history" (
    "id" SERIAL NOT NULL,
    "variantId" INTEGER NOT NULL,
    "orderItemId" INTEGER,
    "change" INTEGER NOT NULL,
    "quantityAfter" INTEGER NOT NULL,
    "type" "InventoryChangeType" NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "inventory_history_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user_saved" (
    "userId" INTEGER NOT NULL,
    "productId" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "user_saved_pkey" PRIMARY KEY ("userId","productId")
);

-- CreateTable
CREATE TABLE "product_like" (
    "userId" INTEGER NOT NULL,
    "productId" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "product_like_pkey" PRIMARY KEY ("userId","productId")
);

-- CreateTable
CREATE TABLE "cart" (
    "id" SERIAL NOT NULL,
    "userId" INTEGER NOT NULL,
    "status" "CartStatus" NOT NULL DEFAULT 'active',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "cart_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "cart_item" (
    "id" SERIAL NOT NULL,
    "cartId" INTEGER NOT NULL,
    "variantId" INTEGER NOT NULL,
    "quantity" INTEGER NOT NULL DEFAULT 1,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "cart_item_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "order" (
    "id" SERIAL NOT NULL,
    "buyerId" INTEGER NOT NULL,
    "cartId" INTEGER NOT NULL,
    "checkoutKey" TEXT NOT NULL,
    "currency" CHAR(3) NOT NULL,
    "totalAmount" DECIMAL(14,2) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "order_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "seller_order" (
    "id" SERIAL NOT NULL,
    "orderId" INTEGER NOT NULL,
    "storeId" INTEGER NOT NULL,
    "status" "OrderStatus" NOT NULL DEFAULT 'pending',
    "deliveryMethod" "DeliveryMethod" NOT NULL,
    "deliveryAddress" JSONB,
    "pickupDetails" JSONB,
    "comment" TEXT,
    "subtotal" DECIMAL(14,2) NOT NULL,
    "discountAmount" DECIMAL(14,2) NOT NULL DEFAULT 0,
    "deliveryFee" DECIMAL(14,2) NOT NULL DEFAULT 0,
    "totalAmount" DECIMAL(14,2) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "seller_order_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "order_item" (
    "id" SERIAL NOT NULL,
    "sellerOrderId" INTEGER NOT NULL,
    "variantId" INTEGER NOT NULL,
    "productTitle" TEXT NOT NULL,
    "skuSnapshot" TEXT NOT NULL,
    "optionsSnapshot" JSONB NOT NULL DEFAULT '{}',
    "unitPrice" DECIMAL(12,2) NOT NULL,
    "quantity" INTEGER NOT NULL,
    "discountAmount" DECIMAL(14,2) NOT NULL DEFAULT 0,
    "lineTotal" DECIMAL(14,2) NOT NULL,

    CONSTRAINT "order_item_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "order_status_history" (
    "id" SERIAL NOT NULL,
    "sellerOrderId" INTEGER NOT NULL,
    "changedById" INTEGER,
    "fromStatus" "OrderStatus",
    "toStatus" "OrderStatus" NOT NULL,
    "reason" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "order_status_history_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "review" (
    "id" SERIAL NOT NULL,
    "userId" INTEGER NOT NULL,
    "productId" INTEGER NOT NULL,
    "orderItemId" INTEGER NOT NULL,
    "isAnonymous" BOOLEAN NOT NULL DEFAULT false,
    "rating" INTEGER NOT NULL,
    "text" TEXT NOT NULL,
    "status" "ReviewStatus" NOT NULL DEFAULT 'pending',
    "moderationReason" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "review_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "review_reply" (
    "id" SERIAL NOT NULL,
    "reviewId" INTEGER NOT NULL,
    "authorId" INTEGER NOT NULL,
    "text" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "review_reply_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "offer" (
    "id" SERIAL NOT NULL,
    "createdById" INTEGER NOT NULL,
    "storeId" INTEGER,
    "title" VARCHAR(200) NOT NULL,
    "type" "OfferType" NOT NULL,
    "status" "OfferStatus" NOT NULL DEFAULT 'draft',
    "discountType" "DiscountType" NOT NULL,
    "discountValue" DECIMAL(12,2) NOT NULL,
    "currency" CHAR(3),
    "startAt" TIMESTAMP(3) NOT NULL,
    "endAt" TIMESTAMP(3) NOT NULL,
    "priority" INTEGER NOT NULL DEFAULT 0,
    "conditions" JSONB NOT NULL DEFAULT '{}',
    "maxRedemptions" INTEGER,
    "maxPerUser" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "offer_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "offer_product" (
    "offerId" INTEGER NOT NULL,
    "productId" INTEGER NOT NULL,

    CONSTRAINT "offer_product_pkey" PRIMARY KEY ("offerId","productId")
);

-- CreateTable
CREATE TABLE "offer_category" (
    "offerId" INTEGER NOT NULL,
    "categoryId" INTEGER NOT NULL,

    CONSTRAINT "offer_category_pkey" PRIMARY KEY ("offerId","categoryId")
);

-- CreateTable
CREATE TABLE "offer_redemption" (
    "id" SERIAL NOT NULL,
    "offerId" INTEGER NOT NULL,
    "userId" INTEGER NOT NULL,
    "orderItemId" INTEGER NOT NULL,
    "discountAmount" DECIMAL(14,2) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "offer_redemption_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user_preferences" (
    "userId" INTEGER NOT NULL,
    "personalizationEnabled" BOOLEAN NOT NULL DEFAULT true,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "user_preferences_pkey" PRIMARY KEY ("userId")
);

-- CreateTable
CREATE TABLE "user_interest" (
    "userId" INTEGER NOT NULL,
    "categoryId" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "user_interest_pkey" PRIMARY KEY ("userId","categoryId")
);

-- CreateTable
CREATE TABLE "user_event" (
    "id" BIGSERIAL NOT NULL,
    "eventKey" UUID NOT NULL,
    "userId" INTEGER NOT NULL,
    "type" "EventType" NOT NULL,
    "productId" INTEGER,
    "offerId" INTEGER,
    "recommendationItemId" INTEGER,
    "searchQuery" TEXT,
    "durationMs" INTEGER,
    "context" JSONB,
    "occurredAt" TIMESTAMPTZ(3) NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "user_event_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "personalization_settings" (
    "id" INTEGER NOT NULL DEFAULT 1,
    "activeConfigId" INTEGER NOT NULL,
    "enabled" BOOLEAN NOT NULL DEFAULT true,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "personalization_settings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "recommendation_config" (
    "id" SERIAL NOT NULL,
    "version" INTEGER NOT NULL,
    "createdById" INTEGER,
    "method" "RecommendationMethod" NOT NULL DEFAULT 'hybrid',
    "contentWeight" DECIMAL(7,6) NOT NULL DEFAULT 0.35,
    "collaborativeWeight" DECIMAL(7,6) NOT NULL DEFAULT 0.30,
    "popularityWeight" DECIMAL(7,6) NOT NULL DEFAULT 0.10,
    "behaviorWeight" DECIMAL(7,6) NOT NULL DEFAULT 0.25,
    "lookbackDays" INTEGER NOT NULL DEFAULT 90,
    "decayHalfLifeDays" INTEGER NOT NULL DEFAULT 30,
    "recommendationLimit" INTEGER NOT NULL DEFAULT 12,
    "minInteractions" INTEGER NOT NULL DEFAULT 5,
    "longViewThresholdMs" INTEGER NOT NULL DEFAULT 30000,
    "publishedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "recommendation_config_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "personalization_weight" (
    "configId" INTEGER NOT NULL,
    "eventType" "EventType" NOT NULL,
    "weight" DECIMAL(10,4) NOT NULL,

    CONSTRAINT "personalization_weight_pkey" PRIMARY KEY ("configId","eventType")
);

-- CreateTable
CREATE TABLE "recommendation_config_component" (
    "configId" INTEGER NOT NULL,
    "method" "RecommendationMethod" NOT NULL,
    "modelVersionId" INTEGER NOT NULL,

    CONSTRAINT "recommendation_config_component_pkey" PRIMARY KEY ("configId","method")
);

-- CreateTable
CREATE TABLE "recommendation" (
    "id" SERIAL NOT NULL,
    "userId" INTEGER,
    "configId" INTEGER NOT NULL,
    "surface" "RecommendationSurface" NOT NULL,
    "servedMethod" "RecommendationMethod" NOT NULL,
    "isPersonalized" BOOLEAN NOT NULL,
    "context" JSONB,
    "fallbackReason" TEXT,
    "inferenceMs" INTEGER,
    "generatedAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "recommendation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "recommendation_item" (
    "id" SERIAL NOT NULL,
    "recommendationId" INTEGER NOT NULL,
    "productId" INTEGER NOT NULL,
    "position" INTEGER NOT NULL,
    "score" DECIMAL(9,6) NOT NULL,
    "componentScores" JSONB,
    "explanation" JSONB,

    CONSTRAINT "recommendation_item_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "dataset_version" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "version" TEXT NOT NULL,
    "sourceUri" TEXT NOT NULL,
    "checksum" TEXT NOT NULL,
    "metadata" JSONB NOT NULL DEFAULT '{}',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "dataset_version_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "model" (
    "id" SERIAL NOT NULL,
    "method" "RecommendationMethod" NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "model_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "model_version" (
    "id" SERIAL NOT NULL,
    "modelId" INTEGER NOT NULL,
    "version" TEXT NOT NULL,
    "codeRevision" TEXT NOT NULL,
    "parameters" JSONB NOT NULL DEFAULT '{}',
    "artifactUri" TEXT,
    "artifactChecksum" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "model_version_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "training_run" (
    "id" SERIAL NOT NULL,
    "modelId" INTEGER NOT NULL,
    "datasetVersionId" INTEGER NOT NULL,
    "outputVersionId" INTEGER,
    "status" "RunStatus" NOT NULL DEFAULT 'queued',
    "parameters" JSONB NOT NULL DEFAULT '{}',
    "trainUntil" TIMESTAMPTZ(3) NOT NULL,
    "seed" INTEGER NOT NULL,
    "codeRevision" TEXT NOT NULL,
    "metrics" JSONB,
    "error" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "startedAt" TIMESTAMP(3),
    "finishedAt" TIMESTAMP(3),

    CONSTRAINT "training_run_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "experiment" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "hypothesis" TEXT NOT NULL,
    "datasetVersionId" INTEGER NOT NULL,
    "trainUntil" TIMESTAMPTZ(3) NOT NULL,
    "validationUntil" TIMESTAMPTZ(3) NOT NULL,
    "testUntil" TIMESTAMPTZ(3) NOT NULL,
    "protocol" JSONB NOT NULL,
    "seed" INTEGER NOT NULL,
    "codeRevision" TEXT NOT NULL,
    "status" "RunStatus" NOT NULL DEFAULT 'queued',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "startedAt" TIMESTAMP(3),
    "finishedAt" TIMESTAMP(3),

    CONSTRAINT "experiment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "experiment_variant" (
    "id" SERIAL NOT NULL,
    "experimentId" INTEGER NOT NULL,
    "configId" INTEGER NOT NULL,
    "name" TEXT NOT NULL,

    CONSTRAINT "experiment_variant_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "experiment_result" (
    "id" SERIAL NOT NULL,
    "variantId" INTEGER NOT NULL,
    "cohort" "EvaluationCohort" NOT NULL,
    "k" INTEGER NOT NULL,
    "precision" DECIMAL(9,8) NOT NULL,
    "recall" DECIMAL(9,8) NOT NULL,
    "ndcg" DECIMAL(9,8) NOT NULL,
    "coverage" DECIMAL(9,8),
    "meanLatencyMs" DECIMAL(14,4) NOT NULL,
    "evaluatedUsers" INTEGER NOT NULL,
    "details" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "experiment_result_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "customer_segment" (
    "id" SERIAL NOT NULL,
    "key" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "definition" JSONB,
    "computedAt" TIMESTAMP(3),

    CONSTRAINT "customer_segment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "customer_segment_member" (
    "segmentId" INTEGER NOT NULL,
    "userId" INTEGER NOT NULL,
    "assignedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "customer_segment_member_pkey" PRIMARY KEY ("segmentId","userId")
);

-- CreateTable
CREATE TABLE "offer_segment" (
    "offerId" INTEGER NOT NULL,
    "segmentId" INTEGER NOT NULL,

    CONSTRAINT "offer_segment_pkey" PRIMARY KEY ("offerId","segmentId")
);

-- CreateTable
CREATE TABLE "analytics_snapshot" (
    "id" SERIAL NOT NULL,
    "scopeKey" TEXT NOT NULL,
    "storeId" INTEGER,
    "periodStart" TIMESTAMPTZ(3) NOT NULL,
    "periodEnd" TIMESTAMPTZ(3) NOT NULL,
    "metrics" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "analytics_snapshot_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "user_email_key" ON "user"("email");

-- CreateIndex
CREATE UNIQUE INDEX "user_phone_key" ON "user"("phone");

-- CreateIndex
CREATE INDEX "user_role_status_idx" ON "user"("role", "status");

-- CreateIndex
CREATE INDEX "address_userId_idx" ON "address"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "session_refreshTokenHash_key" ON "session"("refreshTokenHash");

-- CreateIndex
CREATE INDEX "session_userId_revokedAt_idx" ON "session"("userId", "revokedAt");

-- CreateIndex
CREATE INDEX "session_expiresAt_idx" ON "session"("expiresAt");

-- CreateIndex
CREATE UNIQUE INDEX "store_ownerId_key" ON "store"("ownerId");

-- CreateIndex
CREATE UNIQUE INDEX "store_slug_key" ON "store"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "category_slug_key" ON "category"("slug");

-- CreateIndex
CREATE INDEX "category_parentId_idx" ON "category"("parentId");

-- CreateIndex
CREATE UNIQUE INDEX "product_slug_key" ON "product"("slug");

-- CreateIndex
CREATE INDEX "product_storeId_status_idx" ON "product"("storeId", "status");

-- CreateIndex
CREATE INDEX "product_status_createdAt_idx" ON "product"("status", "createdAt");

-- CreateIndex
CREATE INDEX "product_category_categoryId_idx" ON "product_category"("categoryId");

-- CreateIndex
CREATE UNIQUE INDEX "product_image_productId_position_key" ON "product_image"("productId", "position");

-- CreateIndex
CREATE UNIQUE INDEX "product_variant_sku_key" ON "product_variant"("sku");

-- CreateIndex
CREATE INDEX "product_variant_productId_isActive_idx" ON "product_variant"("productId", "isActive");

-- CreateIndex
CREATE INDEX "product_variant_price_idx" ON "product_variant"("price");

-- CreateIndex
CREATE INDEX "inventory_history_variantId_createdAt_idx" ON "inventory_history"("variantId", "createdAt");

-- CreateIndex
CREATE INDEX "inventory_history_orderItemId_idx" ON "inventory_history"("orderItemId");

-- CreateIndex
CREATE INDEX "user_saved_productId_idx" ON "user_saved"("productId");

-- CreateIndex
CREATE INDEX "product_like_productId_idx" ON "product_like"("productId");

-- CreateIndex
CREATE INDEX "cart_userId_status_idx" ON "cart"("userId", "status");

-- CreateIndex
CREATE INDEX "cart_item_variantId_idx" ON "cart_item"("variantId");

-- CreateIndex
CREATE UNIQUE INDEX "cart_item_cartId_variantId_key" ON "cart_item"("cartId", "variantId");

-- CreateIndex
CREATE UNIQUE INDEX "order_cartId_key" ON "order"("cartId");

-- CreateIndex
CREATE INDEX "order_buyerId_createdAt_idx" ON "order"("buyerId", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "order_buyerId_checkoutKey_key" ON "order"("buyerId", "checkoutKey");

-- CreateIndex
CREATE INDEX "seller_order_storeId_status_createdAt_idx" ON "seller_order"("storeId", "status", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "seller_order_orderId_storeId_key" ON "seller_order"("orderId", "storeId");

-- CreateIndex
CREATE INDEX "order_item_variantId_idx" ON "order_item"("variantId");

-- CreateIndex
CREATE UNIQUE INDEX "order_item_sellerOrderId_variantId_key" ON "order_item"("sellerOrderId", "variantId");

-- CreateIndex
CREATE INDEX "order_status_history_sellerOrderId_createdAt_idx" ON "order_status_history"("sellerOrderId", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "review_orderItemId_key" ON "review"("orderItemId");

-- CreateIndex
CREATE INDEX "review_productId_status_createdAt_idx" ON "review"("productId", "status", "createdAt");

-- CreateIndex
CREATE INDEX "review_userId_idx" ON "review"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "review_reply_reviewId_key" ON "review_reply"("reviewId");

-- CreateIndex
CREATE INDEX "review_reply_authorId_idx" ON "review_reply"("authorId");

-- CreateIndex
CREATE INDEX "offer_storeId_status_idx" ON "offer"("storeId", "status");

-- CreateIndex
CREATE INDEX "offer_status_startAt_endAt_idx" ON "offer"("status", "startAt", "endAt");

-- CreateIndex
CREATE INDEX "offer_createdById_idx" ON "offer"("createdById");

-- CreateIndex
CREATE INDEX "offer_product_productId_idx" ON "offer_product"("productId");

-- CreateIndex
CREATE INDEX "offer_category_categoryId_idx" ON "offer_category"("categoryId");

-- CreateIndex
CREATE INDEX "offer_redemption_offerId_userId_idx" ON "offer_redemption"("offerId", "userId");

-- CreateIndex
CREATE INDEX "offer_redemption_orderItemId_idx" ON "offer_redemption"("orderItemId");

-- CreateIndex
CREATE UNIQUE INDEX "offer_redemption_offerId_orderItemId_key" ON "offer_redemption"("offerId", "orderItemId");

-- CreateIndex
CREATE INDEX "user_interest_categoryId_idx" ON "user_interest"("categoryId");

-- CreateIndex
CREATE UNIQUE INDEX "user_event_eventKey_key" ON "user_event"("eventKey");

-- CreateIndex
CREATE INDEX "user_event_userId_occurredAt_idx" ON "user_event"("userId", "occurredAt");

-- CreateIndex
CREATE INDEX "user_event_productId_type_occurredAt_idx" ON "user_event"("productId", "type", "occurredAt");

-- CreateIndex
CREATE INDEX "user_event_type_occurredAt_idx" ON "user_event"("type", "occurredAt");

-- CreateIndex
CREATE INDEX "user_event_recommendationItemId_type_idx" ON "user_event"("recommendationItemId", "type");

-- CreateIndex
CREATE INDEX "user_event_offerId_type_idx" ON "user_event"("offerId", "type");

-- CreateIndex
CREATE UNIQUE INDEX "recommendation_config_version_key" ON "recommendation_config"("version");

-- CreateIndex
CREATE INDEX "recommendation_config_component_modelVersionId_idx" ON "recommendation_config_component"("modelVersionId");

-- CreateIndex
CREATE INDEX "recommendation_userId_surface_generatedAt_idx" ON "recommendation"("userId", "surface", "generatedAt");

-- CreateIndex
CREATE INDEX "recommendation_configId_generatedAt_idx" ON "recommendation"("configId", "generatedAt");

-- CreateIndex
CREATE INDEX "recommendation_item_productId_idx" ON "recommendation_item"("productId");

-- CreateIndex
CREATE UNIQUE INDEX "recommendation_item_recommendationId_productId_key" ON "recommendation_item"("recommendationId", "productId");

-- CreateIndex
CREATE UNIQUE INDEX "recommendation_item_recommendationId_position_key" ON "recommendation_item"("recommendationId", "position");

-- CreateIndex
CREATE UNIQUE INDEX "dataset_version_name_version_key" ON "dataset_version"("name", "version");

-- CreateIndex
CREATE UNIQUE INDEX "model_name_key" ON "model"("name");

-- CreateIndex
CREATE INDEX "model_method_idx" ON "model"("method");

-- CreateIndex
CREATE UNIQUE INDEX "model_version_modelId_version_key" ON "model_version"("modelId", "version");

-- CreateIndex
CREATE UNIQUE INDEX "training_run_outputVersionId_key" ON "training_run"("outputVersionId");

-- CreateIndex
CREATE INDEX "training_run_modelId_status_idx" ON "training_run"("modelId", "status");

-- CreateIndex
CREATE INDEX "training_run_datasetVersionId_idx" ON "training_run"("datasetVersionId");

-- CreateIndex
CREATE INDEX "experiment_datasetVersionId_idx" ON "experiment"("datasetVersionId");

-- CreateIndex
CREATE INDEX "experiment_variant_configId_idx" ON "experiment_variant"("configId");

-- CreateIndex
CREATE UNIQUE INDEX "experiment_variant_experimentId_name_key" ON "experiment_variant"("experimentId", "name");

-- CreateIndex
CREATE UNIQUE INDEX "experiment_result_variantId_cohort_k_key" ON "experiment_result"("variantId", "cohort", "k");

-- CreateIndex
CREATE UNIQUE INDEX "customer_segment_key_key" ON "customer_segment"("key");

-- CreateIndex
CREATE INDEX "customer_segment_member_userId_idx" ON "customer_segment_member"("userId");

-- CreateIndex
CREATE INDEX "offer_segment_segmentId_idx" ON "offer_segment"("segmentId");

-- CreateIndex
CREATE INDEX "analytics_snapshot_storeId_periodStart_idx" ON "analytics_snapshot"("storeId", "periodStart");

-- CreateIndex
CREATE UNIQUE INDEX "analytics_snapshot_scopeKey_periodStart_periodEnd_key" ON "analytics_snapshot"("scopeKey", "periodStart", "periodEnd");

-- AddForeignKey
ALTER TABLE "address" ADD CONSTRAINT "address_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "session" ADD CONSTRAINT "session_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "store" ADD CONSTRAINT "store_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "user"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "category" ADD CONSTRAINT "category_parentId_fkey" FOREIGN KEY ("parentId") REFERENCES "category"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "product" ADD CONSTRAINT "product_storeId_fkey" FOREIGN KEY ("storeId") REFERENCES "store"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "product_category" ADD CONSTRAINT "product_category_productId_fkey" FOREIGN KEY ("productId") REFERENCES "product"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "product_category" ADD CONSTRAINT "product_category_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "category"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "product_image" ADD CONSTRAINT "product_image_productId_fkey" FOREIGN KEY ("productId") REFERENCES "product"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "product_variant" ADD CONSTRAINT "product_variant_productId_fkey" FOREIGN KEY ("productId") REFERENCES "product"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inventory" ADD CONSTRAINT "inventory_variantId_fkey" FOREIGN KEY ("variantId") REFERENCES "product_variant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inventory_history" ADD CONSTRAINT "inventory_history_variantId_fkey" FOREIGN KEY ("variantId") REFERENCES "inventory"("variantId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inventory_history" ADD CONSTRAINT "inventory_history_orderItemId_fkey" FOREIGN KEY ("orderItemId") REFERENCES "order_item"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_saved" ADD CONSTRAINT "user_saved_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_saved" ADD CONSTRAINT "user_saved_productId_fkey" FOREIGN KEY ("productId") REFERENCES "product"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "product_like" ADD CONSTRAINT "product_like_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "product_like" ADD CONSTRAINT "product_like_productId_fkey" FOREIGN KEY ("productId") REFERENCES "product"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cart" ADD CONSTRAINT "cart_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cart_item" ADD CONSTRAINT "cart_item_cartId_fkey" FOREIGN KEY ("cartId") REFERENCES "cart"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cart_item" ADD CONSTRAINT "cart_item_variantId_fkey" FOREIGN KEY ("variantId") REFERENCES "product_variant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "order" ADD CONSTRAINT "order_buyerId_fkey" FOREIGN KEY ("buyerId") REFERENCES "user"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "order" ADD CONSTRAINT "order_cartId_fkey" FOREIGN KEY ("cartId") REFERENCES "cart"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "seller_order" ADD CONSTRAINT "seller_order_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "order"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "seller_order" ADD CONSTRAINT "seller_order_storeId_fkey" FOREIGN KEY ("storeId") REFERENCES "store"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "order_item" ADD CONSTRAINT "order_item_sellerOrderId_fkey" FOREIGN KEY ("sellerOrderId") REFERENCES "seller_order"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "order_item" ADD CONSTRAINT "order_item_variantId_fkey" FOREIGN KEY ("variantId") REFERENCES "product_variant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "order_status_history" ADD CONSTRAINT "order_status_history_sellerOrderId_fkey" FOREIGN KEY ("sellerOrderId") REFERENCES "seller_order"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "order_status_history" ADD CONSTRAINT "order_status_history_changedById_fkey" FOREIGN KEY ("changedById") REFERENCES "user"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "review" ADD CONSTRAINT "review_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "review" ADD CONSTRAINT "review_productId_fkey" FOREIGN KEY ("productId") REFERENCES "product"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "review" ADD CONSTRAINT "review_orderItemId_fkey" FOREIGN KEY ("orderItemId") REFERENCES "order_item"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "review_reply" ADD CONSTRAINT "review_reply_reviewId_fkey" FOREIGN KEY ("reviewId") REFERENCES "review"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "review_reply" ADD CONSTRAINT "review_reply_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES "user"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "offer" ADD CONSTRAINT "offer_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "user"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "offer" ADD CONSTRAINT "offer_storeId_fkey" FOREIGN KEY ("storeId") REFERENCES "store"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "offer_product" ADD CONSTRAINT "offer_product_offerId_fkey" FOREIGN KEY ("offerId") REFERENCES "offer"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "offer_product" ADD CONSTRAINT "offer_product_productId_fkey" FOREIGN KEY ("productId") REFERENCES "product"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "offer_category" ADD CONSTRAINT "offer_category_offerId_fkey" FOREIGN KEY ("offerId") REFERENCES "offer"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "offer_category" ADD CONSTRAINT "offer_category_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "category"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "offer_redemption" ADD CONSTRAINT "offer_redemption_offerId_fkey" FOREIGN KEY ("offerId") REFERENCES "offer"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "offer_redemption" ADD CONSTRAINT "offer_redemption_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "offer_redemption" ADD CONSTRAINT "offer_redemption_orderItemId_fkey" FOREIGN KEY ("orderItemId") REFERENCES "order_item"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_preferences" ADD CONSTRAINT "user_preferences_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_interest" ADD CONSTRAINT "user_interest_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_interest" ADD CONSTRAINT "user_interest_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "category"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_event" ADD CONSTRAINT "user_event_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_event" ADD CONSTRAINT "user_event_productId_fkey" FOREIGN KEY ("productId") REFERENCES "product"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_event" ADD CONSTRAINT "user_event_offerId_fkey" FOREIGN KEY ("offerId") REFERENCES "offer"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_event" ADD CONSTRAINT "user_event_recommendationItemId_fkey" FOREIGN KEY ("recommendationItemId") REFERENCES "recommendation_item"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "personalization_settings" ADD CONSTRAINT "personalization_settings_activeConfigId_fkey" FOREIGN KEY ("activeConfigId") REFERENCES "recommendation_config"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "recommendation_config" ADD CONSTRAINT "recommendation_config_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "user"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "personalization_weight" ADD CONSTRAINT "personalization_weight_configId_fkey" FOREIGN KEY ("configId") REFERENCES "recommendation_config"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "recommendation_config_component" ADD CONSTRAINT "recommendation_config_component_configId_fkey" FOREIGN KEY ("configId") REFERENCES "recommendation_config"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "recommendation_config_component" ADD CONSTRAINT "recommendation_config_component_modelVersionId_fkey" FOREIGN KEY ("modelVersionId") REFERENCES "model_version"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "recommendation" ADD CONSTRAINT "recommendation_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "recommendation" ADD CONSTRAINT "recommendation_configId_fkey" FOREIGN KEY ("configId") REFERENCES "recommendation_config"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "recommendation_item" ADD CONSTRAINT "recommendation_item_recommendationId_fkey" FOREIGN KEY ("recommendationId") REFERENCES "recommendation"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "recommendation_item" ADD CONSTRAINT "recommendation_item_productId_fkey" FOREIGN KEY ("productId") REFERENCES "product"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "model_version" ADD CONSTRAINT "model_version_modelId_fkey" FOREIGN KEY ("modelId") REFERENCES "model"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "training_run" ADD CONSTRAINT "training_run_modelId_fkey" FOREIGN KEY ("modelId") REFERENCES "model"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "training_run" ADD CONSTRAINT "training_run_datasetVersionId_fkey" FOREIGN KEY ("datasetVersionId") REFERENCES "dataset_version"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "training_run" ADD CONSTRAINT "training_run_outputVersionId_fkey" FOREIGN KEY ("outputVersionId") REFERENCES "model_version"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "experiment" ADD CONSTRAINT "experiment_datasetVersionId_fkey" FOREIGN KEY ("datasetVersionId") REFERENCES "dataset_version"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "experiment_variant" ADD CONSTRAINT "experiment_variant_experimentId_fkey" FOREIGN KEY ("experimentId") REFERENCES "experiment"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "experiment_variant" ADD CONSTRAINT "experiment_variant_configId_fkey" FOREIGN KEY ("configId") REFERENCES "recommendation_config"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "experiment_result" ADD CONSTRAINT "experiment_result_variantId_fkey" FOREIGN KEY ("variantId") REFERENCES "experiment_variant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "customer_segment_member" ADD CONSTRAINT "customer_segment_member_segmentId_fkey" FOREIGN KEY ("segmentId") REFERENCES "customer_segment"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "customer_segment_member" ADD CONSTRAINT "customer_segment_member_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "offer_segment" ADD CONSTRAINT "offer_segment_offerId_fkey" FOREIGN KEY ("offerId") REFERENCES "offer"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "offer_segment" ADD CONSTRAINT "offer_segment_segmentId_fkey" FOREIGN KEY ("segmentId") REFERENCES "customer_segment"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "analytics_snapshot" ADD CONSTRAINT "analytics_snapshot_storeId_fkey" FOREIGN KEY ("storeId") REFERENCES "store"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
