import type { Inventory, InventoryChangeType, InventoryHistory } from '@prisma/client';
import type { PaginationParams, Paginated } from '../../../shared/types';

export type InventoryWithVariant = Inventory & {
  variant: {
    id: number;
    sku: string;
    productId: number;
    product: { id: number; title: string; storeId: number };
  };
};

export type InventoryHistoryRecord = InventoryHistory;

export abstract class InventoryRepository {
  abstract findByVariantForOwner(
    variantId: number,
    ownerId: number,
  ): Promise<InventoryWithVariant | null>;
  abstract findHistoryForOwner(
    variantId: number,
    ownerId: number,
    pagination: PaginationParams,
  ): Promise<Paginated<InventoryHistoryRecord>>;
  abstract changeForOwner(
    variantId: number,
    ownerId: number,
    change: number,
    type: InventoryChangeType,
  ): Promise<InventoryWithVariant>;
}
