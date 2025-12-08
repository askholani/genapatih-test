import { IsString, IsOptional, IsBoolean } from 'class-validator';

export class UpdateUserDto {
  @IsBoolean()
  @IsOptional()
  isActive?: boolean;

  @IsString()
  @IsOptional()
  name?: string;

  @IsString()
  @IsOptional()
  phone?: string;

  @IsString()
  @IsOptional()
  address?: string;

  @IsString()
  @IsOptional()
  email?: string;

  @IsOptional()
  @IsString()
  password?: string; // Accept password instead of passwordHash

  @IsOptional()
  birthDate?: Date; // Add this if you want to handle birthDate

  @IsString() // ← Add this
  @IsOptional()
  role?: string;
}
