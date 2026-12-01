import type { DiscountType, Offer, OfferStatus, OfferType, Prisma } from '@prisma/client';
import type { PaginationParams, Paginated } from '../../../shared/types';

export type OfferQuery = PaginationParams & {
  activeOnly?: boolean;
  status?: OfferStatus;
  type?: OfferType;
  storeId?: number;
  categoryId?: number;
  productId?: number;
  ownerId?: number;
};

export type OfferData = {
  title: string;
  type: OfferType;
  discountType: DiscountType;
  discountValue: number;
  currency?: string;
  startAt: Date;
  endAt: Date;
  priority?: number;
  conditions?: Prisma.InputJsonValue;
  maxRedemptions?: number;
  maxPerUser?: number;
  productIds?: number[];
  categoryIds?: number[];
};

export abstract class OfferRepository {
  abstract findAll(query: OfferQuery): Promise<Paginated<Offer>>;
  abstract findByIdActive(id: number): Promise<Offer | null>;
  abstract findAllByOwner(ownerId: number, pagination: PaginationParams): Promise<Paginated<Offer>>;
  abstract createForOwner(ownerId: number, data: OfferData): Promise<Offer>;
  abstract updateForOwner(id: number, ownerId: number, data: Partial<OfferData>): Promise<Offer>;
  abstract deleteForOwner(id: number, ownerId: number): Promise<void>;
  abstract findAllForAdmin(query: OfferQuery): Promise<Paginated<Offer>>;
  abstract createForAdmin(adminId: number, storeId: number | undefined, data: OfferData): Promise<Offer>;
  abstract updateStatus(id: number, status: OfferStatus): Promise<Offer>;
}
