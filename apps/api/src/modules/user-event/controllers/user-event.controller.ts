import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { CurrentUser, Roles } from '../../../shared/decorators';
import { JwtAuthGuard, RolesGuard } from '../../../shared/guards';
import { CreateUserEventReqDto } from '../dtos';
import { UserEventService } from '../services';

@ApiTags('user-event')
@Controller('user-event')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.buyer)
@ApiBearerAuth('AccessToken')
export class UserEventController {
  constructor(private readonly userEventService: UserEventService) {}

  @ApiOperation({ summary: 'Record a buyer behavior event' })
  @Post()
  create(@CurrentUser() userId: number, @Body() dto: CreateUserEventReqDto) {
    return this.userEventService.create(userId, dto);
  }
}
