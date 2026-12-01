import { Injectable } from '@nestjs/common';
import type { Prisma, UserEvent } from '@prisma/client';
import { PrismaService } from '../../../infrastructure/database/prisma/prisma.service';
import { UserEventRepository } from './user-event.repository';

@Injectable()
export class PrismaUserEventRepository extends UserEventRepository {
  constructor(private readonly prisma: PrismaService) {
    super();
  }

  findByEventKey(eventKey: string): Promise<UserEvent | null> {
    return this.prisma.userEvent.findUnique({ where: { eventKey } });
  }

  create(data: Prisma.UserEventUncheckedCreateInput): Promise<UserEvent> {
    return this.prisma.userEvent.create({ data });
  }
}
