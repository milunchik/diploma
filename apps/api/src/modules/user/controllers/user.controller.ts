import {
  Controller,
  Get,
  Param,
  ParseIntPipe,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { FindUserByIdService } from '../services';
import { JwtAuthGuard } from '../../../shared/guards';
import { CurrentUser } from '../../../shared/decorators';
import { Roles } from '../../../shared/decorators';
import { RolesGuard } from '../../../shared/guards';
import { Role } from '@prisma/client';

@ApiTags('user')
@Controller('user')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth('AccessToken')
export class UserController {
  constructor(private readonly findUserById: FindUserByIdService) {}

  @ApiOperation({ summary: 'Get current user profile' })
  @Get('me')
  async getMe(@CurrentUser() userId: number) {
    const user = await this.findUserById.execute(userId);
    return { id: user.id, email: user.email, name: user.name, role: user.role, status: user.status };
  }

  @ApiOperation({ summary: 'Get user by ID' })
  @Get(':id')
  @UseGuards(RolesGuard)
  @Roles(Role.admin)
  async findById(@Param('id', ParseIntPipe) id: number) {
    const user = await this.findUserById.execute(id);
    return { id: user.id, email: user.email, name: user.name, role: user.role, status: user.status };
  }
}
