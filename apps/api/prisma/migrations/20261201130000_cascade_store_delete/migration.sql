-- Store deletion cascades through store-owned catalog, fulfillment, offer,
-- analytics, and their dependent records.

ALTER TABLE "product" DROP CONSTRAINT "product_storeId_fkey";
ALTER TABLE "product_variant" DROP CONSTRAINT "product_variant_productId_fkey";
ALTER TABLE "inventory" DROP CONSTRAINT "inventory_variantId_fkey";
ALTER TABLE "inventory_history" DROP CONSTRAINT "inventory_history_variantId_fkey";
ALTER TABLE "inventory_history" DROP CONSTRAINT "inventory_history_orderItemId_fkey";
ALTER TABLE "cart_item" DROP CONSTRAINT "cart_item_variantId_fkey";
ALTER TABLE "seller_order" DROP CONSTRAINT "seller_order_storeId_fkey";
ALTER TABLE "order_item" DROP CONSTRAINT "order_item_sellerOrderId_fkey";
ALTER TABLE "order_item" DROP CONSTRAINT "order_item_variantId_fkey";
ALTER TABLE "order_status_history" DROP CONSTRAINT "order_status_history_sellerOrderId_fkey";
ALTER TABLE "review" DROP CONSTRAINT "review_productId_fkey";
ALTER TABLE "review" DROP CONSTRAINT "review_orderItemId_fkey";
ALTER TABLE "offer" DROP CONSTRAINT "offer_storeId_fkey";
ALTER TABLE "offer_redemption" DROP CONSTRAINT "offer_redemption_offerId_fkey";
ALTER TABLE "offer_redemption" DROP CONSTRAINT "offer_redemption_orderItemId_fkey";
ALTER TABLE "recommendation_item" DROP CONSTRAINT "recommendation_item_productId_fkey";
ALTER TABLE "analytics_snapshot" DROP CONSTRAINT "analytics_snapshot_storeId_fkey";

ALTER TABLE "product" ADD CONSTRAINT "product_storeId_fkey" FOREIGN KEY ("storeId") REFERENCES "store"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "product_variant" ADD CONSTRAINT "product_variant_productId_fkey" FOREIGN KEY ("productId") REFERENCES "product"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "inventory" ADD CONSTRAINT "inventory_variantId_fkey" FOREIGN KEY ("variantId") REFERENCES "product_variant"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "inventory_history" ADD CONSTRAINT "inventory_history_variantId_fkey" FOREIGN KEY ("variantId") REFERENCES "inventory"("variantId") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "inventory_history" ADD CONSTRAINT "inventory_history_orderItemId_fkey" FOREIGN KEY ("orderItemId") REFERENCES "order_item"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "cart_item" ADD CONSTRAINT "cart_item_variantId_fkey" FOREIGN KEY ("variantId") REFERENCES "product_variant"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "seller_order" ADD CONSTRAINT "seller_order_storeId_fkey" FOREIGN KEY ("storeId") REFERENCES "store"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "order_item" ADD CONSTRAINT "order_item_sellerOrderId_fkey" FOREIGN KEY ("sellerOrderId") REFERENCES "seller_order"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "order_item" ADD CONSTRAINT "order_item_variantId_fkey" FOREIGN KEY ("variantId") REFERENCES "product_variant"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "order_status_history" ADD CONSTRAINT "order_status_history_sellerOrderId_fkey" FOREIGN KEY ("sellerOrderId") REFERENCES "seller_order"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "review" ADD CONSTRAINT "review_productId_fkey" FOREIGN KEY ("productId") REFERENCES "product"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "review" ADD CONSTRAINT "review_orderItemId_fkey" FOREIGN KEY ("orderItemId") REFERENCES "order_item"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "offer" ADD CONSTRAINT "offer_storeId_fkey" FOREIGN KEY ("storeId") REFERENCES "store"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "offer_redemption" ADD CONSTRAINT "offer_redemption_offerId_fkey" FOREIGN KEY ("offerId") REFERENCES "offer"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "offer_redemption" ADD CONSTRAINT "offer_redemption_orderItemId_fkey" FOREIGN KEY ("orderItemId") REFERENCES "order_item"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "recommendation_item" ADD CONSTRAINT "recommendation_item_productId_fkey" FOREIGN KEY ("productId") REFERENCES "product"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "analytics_snapshot" ADD CONSTRAINT "analytics_snapshot_storeId_fkey" FOREIGN KEY ("storeId") REFERENCES "store"("id") ON DELETE CASCADE ON UPDATE CASCADE;
