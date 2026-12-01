import { Injectable } from '@nestjs/common';
import { OfferStatus, Prisma } from '@prisma/client';
import type { PaginationParams, Paginated } from '../../../shared/types';
import { PrismaService } from '../../../infrastructure/database/prisma/prisma.service';
import { OfferData, OfferQuery, OfferRepository } from './offer.repository';

const offerInclude = {
  store: { select: { id: true, name: true, slug: true } },
  products: { include: { product: { select: { id: true, title: true, slug: true } } } },
  categories: { include: { category: true } },
} satisfies Prisma.OfferInclude;

@Injectable()
export class PrismaOfferRepository extends OfferRepository {
  constructor(private readonly prisma: PrismaService) {
    super();
  }

  async findAll(query: OfferQuery): Promise<Paginated<Prisma.OfferGetPayload<{ include: typeof offerInclude }>>> {
    const now = new Date();
    const where: Prisma.OfferWhereInput = {
      ...(query.activeOnly
        ? { status: OfferStatus.published, startAt: { lte: now }, endAt: { gte: now } }
        : query.status
          ? { status: query.status }
          : {}),
      ...(query.type ? { type: query.type } : {}),
      ...(query.storeId ? { storeId: query.storeId } : {}),
      ...(query.categoryId ? { categories: { some: { categoryId: query.categoryId } } } : {}),
      ...(query.productId ? { products: { some: { productId: query.productId } } } : {}),
      ...(query.ownerId ? { store: { ownerId: query.ownerId } } : {}),
    };
    const [items, total] = await this.prisma.$transaction([
      this.prisma.offer.findMany({ where, include: offerInclude, orderBy: [{ priority: 'desc' }, { createdAt: 'desc' }], skip: query.offset, take: query.limit }),
      this.prisma.offer.count({ where }),
    ]);
    return { items, total, page: query.page, limit: query.limit };
  }

  findByIdActive(id: number) {
    const now = new Date();
    return this.prisma.offer.findFirst({
      where: { id, status: OfferStatus.published, startAt: { lte: now }, endAt: { gte: now } },
      include: offerInclude,
    });
  }

  findAllByOwner(ownerId: number, pagination: PaginationParams) {
    return this.findAll({ ...pagination, activeOnly: false, ownerId });
  }

  async createForOwner(ownerId: number, data: OfferData) {
    const store = await this.prisma.store.findUnique({ where: { ownerId }, select: { id: true } });
    if (!store) throw new Error('STORE_NOT_FOUND');
    return this.createOffer({ ...data, createdById: ownerId, storeId: store.id });
  }

  async updateForOwner(id: number, ownerId: number, data: Partial<OfferData>) {
    const offer = await this.prisma.offer.findFirst({ where: { id, store: { ownerId } }, select: { id: true, storeId: true } });
    if (!offer) throw new Error('OFFER_NOT_FOUND');
    return this.updateOffer(id, data, offer.storeId ?? undefined);
  }

  async deleteForOwner(id: number, ownerId: number): Promise<void> {
    const result = await this.prisma.offer.deleteMany({ where: { id, store: { ownerId } } });
    if (result.count === 0) throw new Error('OFFER_NOT_FOUND');
  }

  findAllForAdmin(query: OfferQuery) {
    return this.findAll(query);
  }

  createForAdmin(adminId: number, storeId: number | undefined, data: OfferData) {
    return this.createOffer({ ...data, createdById: adminId, storeId });
  }

  updateStatus(id: number, status: OfferStatus) {
    return this.prisma.offer.update({ where: { id }, data: { status }, include: offerInclude });
  }

  private async createOffer(data: OfferData & { createdById: number; storeId?: number }) {
    return this.prisma.$transaction(async (tx) => {
      await this.validateTargets(tx, data.storeId, data.productIds);
      await this.validateCategories(tx, data.categoryIds);
      const offer = await tx.offer.create({
        data: {
          createdById: data.createdById,
          storeId: data.storeId,
          title: data.title,
          type: data.type,
          discountType: data.discountType,
          discountValue: data.discountValue,
          currency: data.currency,
          startAt: data.startAt,
          endAt: data.endAt,
          priority: data.priority,
          conditions: data.conditions,
          maxRedemptions: data.maxRedemptions,
          maxPerUser: data.maxPerUser,
        },
      });
      await this.replaceTargets(tx, offer.id, data.productIds, data.categoryIds);
      return tx.offer.findUniqueOrThrow({ where: { id: offer.id }, include: offerInclude });
    });
  }

  private async updateOffer(id: number, data: Partial<OfferData>, storeId?: number) {
    return this.prisma.$transaction(async (tx) => {
      await this.validateTargets(tx, storeId, data.productIds);
      await this.validateCategories(tx, data.categoryIds);
      await tx.offer.update({
        where: { id },
        data: {
          ...(data.title === undefined ? {} : { title: data.title }),
          ...(data.type === undefined ? {} : { type: data.type }),
          ...(data.discountType === undefined ? {} : { discountType: data.discountType }),
          ...(data.discountValue === undefined ? {} : { discountValue: data.discountValue }),
          ...(data.currency === undefined ? {} : { currency: data.currency }),
          ...(data.startAt === undefined ? {} : { startAt: data.startAt }),
          ...(data.endAt === undefined ? {} : { endAt: data.endAt }),
          ...(data.priority === undefined ? {} : { priority: data.priority }),
          ...(data.conditions === undefined ? {} : { conditions: data.conditions }),
          ...(data.maxRedemptions === undefined ? {} : { maxRedemptions: data.maxRedemptions }),
          ...(data.maxPerUser === undefined ? {} : { maxPerUser: data.maxPerUser }),
        },
      });
      if (data.productIds !== undefined || data.categoryIds !== undefined) {
        const existing = await tx.offer.findUniqueOrThrow({ where: { id }, select: { products: true, categories: true } });
        await tx.offerProduct.deleteMany({ where: { offerId: id } });
        await tx.offerCategory.deleteMany({ where: { offerId: id } });
        await this.replaceTargets(tx, id, data.productIds ?? existing.products.map((item) => item.productId), data.categoryIds ?? existing.categories.map((item) => item.categoryId));
      }
      return tx.offer.findUniqueOrThrow({ where: { id }, include: offerInclude });
    });
  }

  private async replaceTargets(tx: Prisma.TransactionClient, offerId: number, productIds?: number[], categoryIds?: number[]) {
    if (productIds?.length) await tx.offerProduct.createMany({ data: [...new Set(productIds)].map((productId) => ({ offerId, productId })) });
    if (categoryIds?.length) await tx.offerCategory.createMany({ data: [...new Set(categoryIds)].map((categoryId) => ({ offerId, categoryId })) });
  }

  private async validateTargets(tx: Prisma.TransactionClient, storeId?: number, productIds?: number[]) {
    if (!productIds?.length) return;
    const count = await tx.product.count({ where: { id: { in: productIds }, ...(storeId ? { storeId } : {}) } });
    if (count !== new Set(productIds).size) throw new Error('INVALID_OFFER_TARGET');
  }

  private async validateCategories(tx: Prisma.TransactionClient, categoryIds?: number[]) {
    if (!categoryIds?.length) return;
    const count = await tx.category.count({ where: { id: { in: categoryIds } } });
    if (count !== new Set(categoryIds).size) throw new Error('INVALID_OFFER_TARGET');
  }
}
