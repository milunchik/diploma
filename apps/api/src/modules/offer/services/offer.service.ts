import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { DiscountType } from '@prisma/client';
import type { Prisma } from '@prisma/client';
import { buildPagination } from '../../../shared/helpers';
import { CreateOfferReqDto, OfferQueryDto, UpdateOfferReqDto, UpdateOfferStatusReqDto } from '../dtos';
import { OfferRepository } from '../repositories';

@Injectable()
export class OfferService {
  constructor(private readonly offerRepository: OfferRepository) {}

  findActive(query: OfferQueryDto) {
    return this.offerRepository.findAll({ ...buildPagination(query.page, query.limit), activeOnly: true, type: query.type, storeId: query.storeId, categoryId: query.categoryId, productId: query.productId });
  }

  async findActiveOne(id: number) {
    const offer = await this.offerRepository.findByIdActive(id);
    if (!offer) throw new NotFoundException('Offer not found');
    return offer;
  }

  findMine(ownerId: number, query: OfferQueryDto) {
    return this.offerRepository.findAllByOwner(ownerId, buildPagination(query.page, query.limit));
  }

  async create(ownerId: number, dto: CreateOfferReqDto) {
    this.validate(dto);
    try {
      return await this.offerRepository.createForOwner(ownerId, this.toCreateData(dto));
    } catch (error) {
      this.handleError(error);
      throw error;
    }
  }

  async update(ownerId: number, id: number, dto: UpdateOfferReqDto) {
    this.validatePartial(dto);
    try {
      return await this.offerRepository.updateForOwner(id, ownerId, this.toUpdateData(dto));
    } catch (error) {
      this.handleError(error);
      throw error;
    }
  }

  async delete(ownerId: number, id: number) {
    try { await this.offerRepository.deleteForOwner(id, ownerId); } catch (error) { this.handleError(error); throw error; }
    return { deleted: true };
  }

  findAllAdmin(query: OfferQueryDto) {
    return this.offerRepository.findAllForAdmin({ ...buildPagination(query.page, query.limit), ...query });
  }

  async createAdmin(adminId: number, storeId: number | undefined, dto: CreateOfferReqDto) {
    this.validate(dto);
    try { return await this.offerRepository.createForAdmin(adminId, storeId, this.toCreateData(dto)); } catch (error) { this.handleError(error); throw error; }
  }

  async updateStatus(id: number, dto: UpdateOfferStatusReqDto) {
    try { return await this.offerRepository.updateStatus(id, dto.status); } catch { throw new NotFoundException('Offer not found'); }
  }

  private toCreateData(dto: CreateOfferReqDto) {
    return {
      ...dto,
      title: dto.title.trim(),
      currency: dto.currency?.trim().toUpperCase(),
      conditions: dto.conditions as Prisma.InputJsonValue | undefined,
    };
  }

  private toUpdateData(dto: UpdateOfferReqDto) {
    return {
      ...dto,
      ...(dto.title === undefined ? {} : { title: dto.title.trim() }),
      currency: dto.currency?.trim().toUpperCase(),
      conditions: dto.conditions as Prisma.InputJsonValue | undefined,
    };
  }

  private validate(dto: CreateOfferReqDto): void {
    if (dto.endAt <= dto.startAt) throw new ConflictException('Offer end time must be after start time');
    if (dto.discountType === DiscountType.percentage && dto.discountValue > 100) throw new ConflictException('Percentage discount cannot exceed 100');
  }

  private validatePartial(dto: UpdateOfferReqDto): void {
    if (dto.startAt && dto.endAt && dto.endAt <= dto.startAt) throw new ConflictException('Offer end time must be after start time');
    if (dto.discountType === DiscountType.percentage && dto.discountValue !== undefined && dto.discountValue > 100) throw new ConflictException('Percentage discount cannot exceed 100');
  }

  private handleError(error: unknown): void {
    if (!(error instanceof Error)) return;
    if (error.message === 'STORE_NOT_FOUND') throw new NotFoundException('Store not found');
    if (error.message === 'OFFER_NOT_FOUND') throw new NotFoundException('Offer not found');
    if (error.message === 'INVALID_OFFER_TARGET') throw new ConflictException('Offer target is invalid for this store');
  }
}
