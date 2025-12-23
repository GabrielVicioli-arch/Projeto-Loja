import { IsString, IsOptional, IsBoolean, IsInt } from 'class-validator';

export class UpdateCategoriaDto {
  @IsString()
  @IsOptional()
  nome?: string;

  @IsString()
  @IsOptional()
  descricao?: string;

  @IsString()
  @IsOptional()
  slug?: string;

  @IsBoolean()
  @IsOptional()
  status?: boolean;
}

