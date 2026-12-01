import { Body, Controller, Get, Patch, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../../../shared/decorators';
import { JwtAuthGuard } from '../../../shared/guards';
import { UpdateProfileReqDto } from '../dtos';
import { ProfileService } from '../services';

@ApiTags('profile')
@Controller('profile')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth('AccessToken')
export class ProfileController {
  constructor(private readonly profileService: ProfileService) {}

  @ApiOperation({ summary: 'Get the authenticated user profile' })
  @Get('me')
  findMine(@CurrentUser() userId: number) {
    return this.profileService.findMine(userId);
  }

  @ApiOperation({ summary: 'Update the authenticated user profile' })
  @Patch('me')
  update(@CurrentUser() userId: number, @Body() dto: UpdateProfileReqDto) {
    return this.profileService.update(userId, dto);
  }
}
