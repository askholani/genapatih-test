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
    const { email, password, name, phone, address } = createUserDto;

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
        name: name || null,
        phone: phone || null,
        address: address || null,
      },
      select: {
        id: true,
        email: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
        name: true,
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
        name: user.name || null,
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
    role: string = 'user', // Optional: parameter to filter by role
  ) {
    const skip = (page - 1) * limit;

    const where: any = {
      id: {
        not: id,
      },
      role: role, // Add role filter
    };

    if (search) {
      where.OR = [
        { email: { contains: search, mode: 'insensitive' } },
        { name: { contains: search, mode: 'insensitive' } },
      ];
    }

    let orderBy: any = { createdAt: 'desc' };
    if (sort) {
      const [field, dir] = sort.split(':');
      const direction = dir === 'asc' ? 'asc' : 'desc';

      const allowed = ['createdAt', 'email', 'name'];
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
          birthDate: true,
          name: true,
          phone: true,
          address: true,
          role: true, // Include role in selection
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
      name: u.name || null,
      phone: u.phone || null,
      address: u.address || null,
      birthDate: u.birthDate || null,
      role: u.role, // Include role in response
    }));

    return {
      data: mapped,
      pagination: {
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
        name: true,
        phone: true,
        address: true,
        birthDate: true,
        role: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }

    return {
      id: user.id,
      email: user.email,
      name: user.name || null,
      phone: user.phone || null,
      address: user.address || null,
      role: user.role || null,
      isActive: user.isActive || null,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
      birthDate: user.birthDate || null,
    };
  }

  async update(id: string, updateUserDto: UpdateUserDto) {
    try {
      const {
        isActive,
        name,
        phone,
        address,
        email,
        password,
        birthDate,
        role,
      } = updateUserDto;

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
          ...(name !== undefined && name !== '' && { name }),
          ...(phone !== undefined && phone !== '' && { phone }),
          ...(address !== undefined && address !== '' && { address }),
          ...(email !== undefined && email !== '' && { email }),
          ...(password !== undefined &&
            password !== '' && {
              passwordHash: await bcrypt.hash(password, 10),
            }),
          ...(birthDate !== undefined && { birthDate }),
          ...(role !== undefined && role !== '' && { role }),
        },
        select: {
          id: true,
          email: true,
          isActive: true,
          createdAt: true,
          updatedAt: true,
          name: true,
          phone: true,
          address: true,
          role: true,
        },
      });
      return {
        id: updatedUser.id,
        email: updatedUser.email,
        isActive: updatedUser.isActive,
        createdAt: updatedUser.createdAt,
        updatedAt: updatedUser.updatedAt,
        name: updatedUser.name || null,
        phone: updatedUser.phone || null,
        address: updatedUser.address || null,
        role: updatedUser.role || null,
      };
    } catch (error) {
      console.error('Error updating user:', error);
    }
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
