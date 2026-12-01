import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { UpdateProfileReqDto } from '../dtos';
import { ProfileRepository } from '../repositories';

@Injectable()
export class ProfileService {
  constructor(private readonly profileRepository: ProfileRepository) {}

  async findMine(userId: number) {
    const profile = await this.profileRepository.findById(userId);
    if (!profile) throw new NotFoundException('Profile not found');
    return profile;
  }

  async update(userId: number, dto: UpdateProfileReqDto) {
    try {
      return await this.profileRepository.update(userId, {
        ...(dto.name === undefined ? {} : { name: dto.name.trim() }),
        ...(dto.email === undefined ? {} : { email: dto.email.trim().toLowerCase() }),
        ...(dto.phone === undefined ? {} : { phone: dto.phone?.trim() || null }),
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        throw new ConflictException('Email or phone is already in use');
      }
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025') {
        throw new NotFoundException('Profile not found');
      }
      throw error;
    }
  }
}
