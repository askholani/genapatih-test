import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  ValidationPipe,
  UseGuards,
  ParseIntPipe,
  DefaultValuePipe,
  Res,
  Request,
} from '@nestjs/common';

import { UsersService } from './users.service';
import { CreateUserDto, UpdateUserDto } from './dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { Response } from 'express';

const MAX_LIMIT = 100;

@Controller('users')
@UseGuards(JwtAuthGuard)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post()
  async create(@Body(ValidationPipe) createUserDto: CreateUserDto) {
    return this.usersService.create(createUserDto);
  }

  @Get()
  async findAll(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
    @Query('search') search?: string,
    @Query('sort') sort?: string,
    @Res({ passthrough: true }) res?: Response,
    @Request() req?: any,
  ) {
    console.log('✅ GET /users reached - User making request:', req?.user);

    page = Number.isNaN(page) ? 1 : Math.max(1, page);
    limit = Number.isNaN(limit) ? 10 : Math.max(1, Math.min(limit, MAX_LIMIT));

    const result = await this.usersService.findAll(
      req.user.id,
      page,
      limit,
      search,
      sort,
    );

    const totalPages = result.meta.totalPages;
    const base = '/users';
    const build = (p: number) => {
      const params = new URLSearchParams();
      params.set('page', String(p));
      params.set('limit', String(limit));
      if (search) params.set('search', search);
      if (sort) params.set('sort', sort);
      return `${base}?${params.toString()}`;
    };

    const links: string[] = [];
    if (totalPages > 0) {
      links.push(`<${build(1)}>; rel="first"`);
      if (page > 1) links.push(`<${build(page - 1)}>; rel="prev"`);
      if (page < totalPages) links.push(`<${build(page + 1)}>; rel="next"`);
      links.push(`<${build(totalPages)}>; rel="last"`);
    }

    if (res && links.length) {
      res.setHeader('Link', links.join(', '));
    }

    return result;
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.usersService.findOne(id);
  }

  @Put(':id')
  async update(
    @Param('id') id: string,
    @Body(ValidationPipe) updateUserDto: UpdateUserDto,
  ) {
    return this.usersService.update(id, updateUserDto);
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    return this.usersService.remove(id);
  }
}
