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
import { response } from 'src/helpers/response';

const MAX_LIMIT = 100;

@Controller('users')
@UseGuards(JwtAuthGuard)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post()
  async create(
    @Body(ValidationPipe) createUserDto: CreateUserDto,
    @Res() res: Response,
  ) {
    try {
      const result = await this.usersService.create(createUserDto);
      response(res, 201, true, result, 'User created successfully');
    } catch (error) {
      console.error('Error creating user:', error);
      response(res, 500, false, null, 'Internal server error');
    }
  }

  @Get()
  async findAll(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
    @Query('search') search?: string,
    @Query('sort') sort?: string,
    @Res() res?: Response,
    @Request() req?: any,
  ) {
    page = Number.isNaN(page) ? 1 : Math.max(1, page);
    limit = Number.isNaN(limit) ? 10 : Math.max(1, Math.min(limit, MAX_LIMIT));

    try {
      const result = await this.usersService.findAll(
        req.user.id,
        page,
        limit,
        search,
        sort,
      );

      const totalPages = result.pagination.totalPages;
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
      response(
        res,
        200,
        true,
        result.data,
        'Users fetched successfully',
        result.pagination,
      );
    } catch (error) {
      console.error('Error fetching users:', error);
      response(res, 500, false, null, 'Internal server error');
    }
  }

  @Get(':id')
  async findOne(@Param('id') id: string, @Res() res: Response) {
    try {
      const result = await this.usersService.findOne(id);
      response(res, 200, true, result, 'User fetched successfully');
    } catch (error) {
      console.error('Error fetching user:', error);
      response(error, 500, false, null, 'Internal server error');
    }
  }

  @Put(':id/role')
  async updateRole(
    @Param('id') id: string,
    @Res() res: Response,
    @Body(ValidationPipe) updateUserDto: UpdateUserDto,
  ) {
    try {
      const result = await this.usersService.update(id, updateUserDto);
      response(res, 200, true, result, 'User fetched successfully');
    } catch (error) {
      console.error('Error fetching user:', error);
      response(error, 500, false, null, 'Internal server error');
    }
  }

  @Put(':id')
  async update(
    @Param('id') id: string,
    @Body(ValidationPipe) updateUserDto: UpdateUserDto,
    @Res() res: Response,
  ) {
    try {
      const result = await this.usersService.update(id, updateUserDto);
      response(res, 200, true, result, 'User updated successfully');
    } catch (error) {
      console.error('Error updating user:', error);
      response(res, 500, false, null, 'Internal server error');
    }
  }

  @Delete(':id')
  async remove(@Param('id') id: string, @Res() res: Response) {
    try {
      const result = await this.usersService.remove(id);
      response(res, 200, true, result, 'User deleted successfully');
    } catch (error) {
      console.error('Error deleting user:', error);
      response(res, 500, false, null, 'Internal server error');
    }
  }
}
