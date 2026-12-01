import { Body, Controller, Get, Patch, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../../../shared/decorators';
import { JwtAuthGuard } from '../../../shared/guards';
import { UpdateUserPreferencesReqDto } from '../dtos';
import { UserPreferencesService } from '../services';

@ApiTags('user-preferences')
@Controller('user-preferences')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth('AccessToken')
export class UserPreferencesController {
  constructor(private readonly service: UserPreferencesService) {}

  @ApiOperation({ summary: 'Get the authenticated user preferences' })
  @Get('me')
  findMine(@CurrentUser() userId: number) {
    return this.service.findMine(userId);
  }

  @ApiOperation({ summary: 'Update the authenticated user preferences' })
  @Patch('me')
  update(@CurrentUser() userId: number, @Body() dto: UpdateUserPreferencesReqDto) {
    return this.service.update(userId, dto);
  }
}
