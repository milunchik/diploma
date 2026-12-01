import {
    CanActivate,
    ExecutionContext, ForbiddenException,
    Injectable,
} from '@nestjs/common';
import type { Request } from 'express';
import { Reflector } from '@nestjs/core';
import {Role} from "@prisma/client";
import { ROLES_KEY } from '../decorators/role.decorator';
import { UserRepository } from '../../modules/user/repositories/user.repository';

@Injectable()
export class RolesGuard implements CanActivate{
    constructor(private readonly reflector: Reflector, private readonly users: UserRepository) {}

    async canActivate(context: ExecutionContext): Promise<boolean> {
        const requiredRoles = this.reflector.getAllAndOverride<Role[]>(
            ROLES_KEY,
            [context.getHandler(), context.getClass()],
        );

        if(!requiredRoles || requiredRoles.length === 0) return true;

        const request = context.switchToHttp().getRequest<Request>();
        const user = request.user;

        if (!user) {
            throw new ForbiddenException('Access denied');
        }

        const currentUser = await this.users.findById(user.userId);
        if (!currentUser || !requiredRoles.includes(currentUser.role)) {
            throw new ForbiddenException('Insufficient permissions');
        }

        return true;
    }
}
