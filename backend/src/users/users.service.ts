import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateUserDto, UpdateUserDto } from './dto';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async create(createUserDto: CreateUserDto) {
    const { email, password, fullName, phone, address } = createUserDto;

    const existingUser = await this.prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      throw new ConflictException('User with this email already exists');
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await this.prisma.user.create({
      data: {
        email,
        passwordHash: hashedPassword,
        fullName: fullName || null,
        phone: phone || null,
        address: address || null,
      },
      select: {
        id: true,
        email: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
        fullName: true,
        phone: true,
        address: true,
      },
    });

    return {
      id: user.id,
      email: user.email,
      isActive: user.isActive,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
      profile: {
        fullName: user.fullName || null,
        phone: user.phone || null,
        address: user.address || null,
      },
    };
  }

  async findAll(
    id: string,
    page: number = 1,
    limit: number = 10,
    search?: string,
    sort?: string,
  ) {
    const skip = (page - 1) * limit;

    const where: any = {
      id: {
        not: id,
      },
    };

    if (search) {
      where.OR = [
        { email: { contains: search, mode: 'insensitive' } },
        { fullName: { contains: search, mode: 'insensitive' } },
      ];
    }

    let orderBy: any = { createdAt: 'desc' };
    if (sort) {
      const [field, dir] = sort.split(':');
      const direction = dir === 'asc' ? 'asc' : 'desc';

      const allowed = ['createdAt', 'email', 'fullName'];
      if (allowed.includes(field)) {
        orderBy = { [field]: direction };
      }
    }

    const [users, total] = await Promise.all([
      this.prisma.user.findMany({
        where,
        skip,
        take: limit,
        select: {
          id: true,
          email: true,
          isActive: true,
          createdAt: true,
          updatedAt: true,
          fullName: true,
          phone: true,
          address: true,
        },
        orderBy,
      }),
      this.prisma.user.count({ where }),
    ]);

    const mapped = users.map((u: any) => ({
      id: u.id,
      email: u.email,
      isActive: u.isActive,
      createdAt: u.createdAt,
      updatedAt: u.updatedAt,
      profile: {
        fullName: u.fullName || null,
        phone: u.phone || null,
        address: u.address || null,
      },
    }));

    return {
      data: mapped,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }
  async findOne(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
        fullName: true,
        phone: true,
        address: true,
      },
    });

    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }

    return {
      id: user.id,
      email: user.email,
      isActive: user.isActive,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
      profile: {
        fullName: user.fullName || null,
        phone: user.phone || null,
        address: user.address || null,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
    };
  }

  async update(id: string, updateUserDto: UpdateUserDto) {
    const { isActive, fullName, phone, address } = updateUserDto;

    const user = await this.prisma.user.findUnique({
      where: { id },
    });

    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }

    const updatedUser = await this.prisma.user.update({
      where: { id },
      data: {
        ...(isActive !== undefined && { isActive }),
        ...(fullName !== undefined && { fullName }),
        ...(phone !== undefined && { phone }),
        ...(address !== undefined && { address }),
      },
      select: {
        id: true,
        email: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
        fullName: true,
        phone: true,
        address: true,
      },
    });

    return {
      id: updatedUser.id,
      email: updatedUser.email,
      isActive: updatedUser.isActive,
      createdAt: updatedUser.createdAt,
      updatedAt: updatedUser.updatedAt,
      profile: {
        fullName: updatedUser.fullName || null,
        phone: updatedUser.phone || null,
        address: updatedUser.address || null,
      },
    };
  }

  async remove(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
    });

    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }

    await this.prisma.user.delete({
      where: { id },
    });

    return { message: 'User deleted successfully' };
  }
}
