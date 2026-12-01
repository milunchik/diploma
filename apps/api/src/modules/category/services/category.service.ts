import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { buildPagination } from '../../../shared/helpers';
import { CategoryQueryDto, CreateCategoryReqDto, UpdateCategoryReqDto, UpdateCategoryStatusReqDto } from '../dtos';
import { CategoryRepository } from '../repositories';

@Injectable()
export class CategoryService {
  constructor(private readonly categoryRepository: CategoryRepository) {}

  findActive(query: CategoryQueryDto) {
    return this.categoryRepository.findAllActive({ ...buildPagination(query.page, query.limit), search: query.search, parentId: query.parentId });
  }

  async findActiveOne(id: number) {
    const category = await this.categoryRepository.findByIdActive(id);
    if (!category) throw new NotFoundException('Category not found');
    return category;
  }

  findAllAdmin(query: CategoryQueryDto) {
    return this.categoryRepository.findAllForAdmin({ ...buildPagination(query.page, query.limit), search: query.search, parentId: query.parentId, isActive: query.isActive });
  }

  async create(dto: CreateCategoryReqDto) {
    try {
      return await this.categoryRepository.create(this.toData(dto));
    } catch (error) {
      this.handleError(error);
      throw error;
    }
  }

  async update(id: number, dto: UpdateCategoryReqDto) {
    try {
      return await this.categoryRepository.update(id, {
        ...(dto.title === undefined ? {} : { title: dto.title.trim() }),
        ...(dto.slug === undefined ? {} : { slug: dto.slug.trim().toLowerCase() }),
        ...(dto.parentId === undefined ? {} : { parentId: dto.parentId }),
        ...(dto.isActive === undefined ? {} : { isActive: dto.isActive }),
      });
    } catch (error) {
      this.handleError(error);
      throw error;
    }
  }

  async updateStatus(id: number, dto: UpdateCategoryStatusReqDto) {
    try {
      return await this.categoryRepository.updateStatus(id, dto.isActive);
    } catch (error) {
      this.handleError(error);
      throw error;
    }
  }

  private toData(dto: CreateCategoryReqDto) {
    return {
      title: dto.title.trim(),
      slug: dto.slug.trim().toLowerCase(),
      parentId: dto.parentId,
      isActive: dto.isActive,
    };
  }

  private handleError(error: unknown): void {
    if (error instanceof Error && error.message === 'INVALID_PARENT') throw new ConflictException('Category parent is invalid');
    if (error instanceof Error && error.message === 'ACTIVE_CHILDREN') throw new ConflictException('Deactivate child categories first');
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === 'P2002') throw new ConflictException('Category slug is already in use');
      if (error.code === 'P2025') throw new NotFoundException('Category not found');
    }
  }
}
