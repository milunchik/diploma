import { ConflictException, Injectable } from '@nestjs/common';
import { UpdateUserPreferencesReqDto } from '../dtos';
import { UserPreferencesRepository } from '../repositories';

@Injectable()
export class UserPreferencesService {
  constructor(private readonly repository: UserPreferencesRepository) {}

  findMine(userId: number) {
    return this.repository.findByUser(userId);
  }

  async update(userId: number, dto: UpdateUserPreferencesReqDto) {
    try {
      return await this.repository.update(userId, dto);
    } catch (error) {
      if (error instanceof Error && error.message === 'INVALID_CATEGORY') {
        throw new ConflictException('One or more categories are invalid or inactive');
      }
      throw error;
    }
  }
}
