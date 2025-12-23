import { IsString, IsOptional, IsBoolean, IsInt } from 'class-validator';

export class UpdateSubcategoriaNivel1Dto {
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

  @IsInt()
  @IsOptional()
  categoriaId?: number;
}












