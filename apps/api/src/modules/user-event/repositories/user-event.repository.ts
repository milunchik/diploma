import type { Prisma, UserEvent } from '@prisma/client';

export abstract class UserEventRepository {
  abstract findByEventKey(eventKey: string): Promise<UserEvent | null>;
  abstract create(data: Prisma.UserEventUncheckedCreateInput): Promise<UserEvent>;
}
