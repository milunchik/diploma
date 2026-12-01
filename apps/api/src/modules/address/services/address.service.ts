import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateAddressReqDto, UpdateAddressReqDto } from '../dtos';
import { AddressRepository } from '../repositories';

@Injectable()
export class AddressService {
  constructor(private readonly addressRepository: AddressRepository) {}

  findMine(userId: number) {
    return this.addressRepository.findAllByUser(userId);
  }

  async findOne(userId: number, addressId: number) {
    const address = await this.addressRepository.findByIdForUser(addressId, userId);
    if (!address) throw new NotFoundException('Address not found');
    return address;
  }

  create(userId: number, dto: CreateAddressReqDto) {
    return this.addressRepository.create(userId, this.toCreateData(userId, dto));
  }

  async update(userId: number, addressId: number, dto: UpdateAddressReqDto) {
    await this.findOne(userId, addressId);

    if (dto.isDefault === true) {
      await this.addressRepository.setDefault(addressId, userId);
    }

    return this.addressRepository.update(addressId, userId, {
      ...(dto.label === undefined ? {} : { label: dto.label.trim() }),
      ...(dto.recipientName === undefined ? {} : { recipientName: dto.recipientName.trim() }),
      ...(dto.phone === undefined ? {} : { phone: dto.phone.trim() }),
      ...(dto.countryCode === undefined ? {} : { countryCode: dto.countryCode.toUpperCase() }),
      ...(dto.city === undefined ? {} : { city: dto.city.trim() }),
      ...(dto.addressLine === undefined ? {} : { addressLine: dto.addressLine.trim() }),
      ...(dto.postalCode === undefined ? {} : { postalCode: dto.postalCode.trim() }),
      ...(dto.isDefault === undefined || dto.isDefault === true
        ? {}
        : { isDefault: false }),
    });
  }

  async delete(userId: number, addressId: number): Promise<void> {
    await this.findOne(userId, addressId);
    await this.addressRepository.delete(addressId, userId);
  }

  async setDefault(userId: number, addressId: number) {
    try {
      return await this.addressRepository.setDefault(addressId, userId);
    } catch (error) {
      if (error instanceof Error && error.message === 'ADDRESS_NOT_FOUND') {
        throw new NotFoundException('Address not found');
      }
      throw error;
    }
  }

  private toCreateData(userId: number, dto: CreateAddressReqDto) {
    return {
      userId,
      label: dto.label?.trim(),
      recipientName: dto.recipientName.trim(),
      phone: dto.phone.trim(),
      countryCode: dto.countryCode.toUpperCase(),
      city: dto.city.trim(),
      addressLine: dto.addressLine.trim(),
      postalCode: dto.postalCode.trim(),
      isDefault: dto.isDefault,
    };
  }
}
