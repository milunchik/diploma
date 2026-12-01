import type { Prisma } from '@prisma/client';
import type { PaginationParams, Paginated } from '../../../shared/types';

export type CategoryRecord = Prisma.CategoryGetPayload<{
  include: {
    parent: { select: { id: true; title: true; slug: true } };
    children: { select: { id: true; title: true; slug: true; parentId: true; isActive: true } };
  };
}>;

export type CategoryQuery = PaginationParams & {
  search?: string;
  parentId?: number;
  isActive?: boolean;
};

export type CategoryData = {
  title: string;
  slug: string;
  parentId?: number | null;
  isActive?: boolean;
};

export abstract class CategoryRepository {
  abstract findAllActive(query: CategoryQuery): Promise<Paginated<CategoryRecord>>;
  abstract findByIdActive(id: number): Promise<CategoryRecord | null>;
  abstract findAllForAdmin(query: CategoryQuery): Promise<Paginated<CategoryRecord>>;
  abstract create(data: CategoryData): Promise<CategoryRecord>;
  abstract update(id: number, data: Partial<CategoryData>): Promise<CategoryRecord>;
  abstract updateStatus(id: number, isActive: boolean): Promise<CategoryRecord>;
}
