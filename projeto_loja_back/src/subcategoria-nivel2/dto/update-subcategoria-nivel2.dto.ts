import { IsString, IsOptional, IsBoolean, IsInt } from 'class-validator';

export class UpdateSubcategoriaNivel2Dto {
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
  subcategoriaNivel1Id?: number;
}












