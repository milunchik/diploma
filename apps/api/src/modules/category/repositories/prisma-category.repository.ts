import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../../infrastructure/database/prisma/prisma.service';
import type { Paginated } from '../../../shared/types';
import { CategoryData, CategoryQuery, CategoryRecord, CategoryRepository } from './category.repository';

const categoryInclude = {
  parent: { select: { id: true, title: true, slug: true } },
  children: { select: { id: true, title: true, slug: true, parentId: true, isActive: true }, orderBy: { title: 'asc' as const } },
} satisfies Prisma.CategoryInclude;

@Injectable()
export class PrismaCategoryRepository extends CategoryRepository {
  constructor(private readonly prisma: PrismaService) {
    super();
  }

  findAllActive(query: CategoryQuery) {
    return this.findAll({ ...query, isActive: true });
  }

  findByIdActive(id: number): Promise<CategoryRecord | null> {
    return this.prisma.category.findFirst({ where: { id, isActive: true }, include: categoryInclude });
  }

  findAllForAdmin(query: CategoryQuery) {
    return this.findAll(query);
  }

  async create(data: CategoryData): Promise<CategoryRecord> {
    await this.validateParent(undefined, data.parentId);
    return this.prisma.category.create({ data, include: categoryInclude });
  }

  async update(id: number, data: Partial<CategoryData>): Promise<CategoryRecord> {
    await this.validateParent(id, data.parentId);
    return this.prisma.category.update({ where: { id }, data, include: categoryInclude });
  }

  async updateStatus(id: number, isActive: boolean): Promise<CategoryRecord> {
    if (!isActive) {
      const activeChildren = await this.prisma.category.count({ where: { parentId: id, isActive: true } });
      if (activeChildren > 0) throw new Error('ACTIVE_CHILDREN');
    }
    return this.prisma.category.update({ where: { id }, data: { isActive }, include: categoryInclude });
  }

  private async findAll(query: CategoryQuery): Promise<Paginated<CategoryRecord>> {
    const where: Prisma.CategoryWhereInput = {
      ...(query.isActive === undefined ? {} : { isActive: query.isActive }),
      ...(query.parentId === undefined ? {} : { parentId: query.parentId }),
      ...(query.search?.trim() ? { title: { contains: query.search.trim(), mode: 'insensitive' } } : {}),
    };
    const [items, total] = await this.prisma.$transaction([
      this.prisma.category.findMany({ where, include: categoryInclude, orderBy: { title: 'asc' }, skip: query.offset, take: query.limit }),
      this.prisma.category.count({ where }),
    ]);
    return { items, total, page: query.page, limit: query.limit };
  }

  private async validateParent(categoryId: number | undefined, parentId: number | null | undefined): Promise<void> {
    if (parentId === undefined || parentId === null) return;
    if (categoryId === parentId) throw new Error('INVALID_PARENT');

    let currentId: number | null = parentId;
    const visited = new Set<number>();
    while (currentId !== null) {
      if (visited.has(currentId) || currentId === categoryId) throw new Error('INVALID_PARENT');
      visited.add(currentId);
      const parent: { parentId: number | null; isActive: boolean } | null = await this.prisma.category.findUnique({ where: { id: currentId }, select: { parentId: true, isActive: true } });
      if (!parent) throw new Error('INVALID_PARENT');
      if (!parent.isActive) throw new Error('INVALID_PARENT');
      currentId = parent.parentId;
    }
  }
}
