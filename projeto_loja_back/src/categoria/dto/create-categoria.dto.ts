import { IsString, IsNotEmpty, IsOptional, IsBoolean, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

// Nível 3 (mais interno - sem filhos)
class CreateSubcategoriaNivel3Dto {
  @IsString()
  @IsNotEmpty()
  nome: string;

  @IsString()
  @IsNotEmpty()
  descricao: string;

  @IsString()
  @IsOptional()
  slug?: string;

  @IsBoolean()
  @IsOptional()
  status?: boolean;
}

// Nível 2 (pode ter Nível 3)
class CreateSubcategoriaNivel2Dto {
  @IsString()
  @IsNotEmpty()
  nome: string;

  @IsString()
  @IsNotEmpty()
  descricao: string;

  @IsString()
  @IsOptional()
  slug?: string;

  @IsBoolean()
  @IsOptional()
  status?: boolean;

  @IsOptional()
  @ValidateNested()
  @Type(() => CreateSubcategoriaNivel3Dto)
  subcategoriaNivel3?: CreateSubcategoriaNivel3Dto;
}

// Nível 1 (pode ter Nível 2)
class CreateSubcategoriaNivel1Dto {
  @IsString()
  @IsNotEmpty()
  nome: string;

  @IsString()
  @IsNotEmpty()
  descricao: string;

  @IsString()
  @IsOptional()
  slug?: string;

  @IsBoolean()
  @IsOptional()
  status?: boolean;

  @IsOptional()
  @ValidateNested()
  @Type(() => CreateSubcategoriaNivel2Dto)
  subcategoriaNivel2?: CreateSubcategoriaNivel2Dto;
}

// Categoria (pode ter Nível 1)
export class CreateCategoriaDto {
  @IsString()
  @IsNotEmpty()
  nome: string;

  @IsString()
  @IsNotEmpty()
  descricao: string;

  @IsString()
  @IsOptional()
  slug?: string;

  @IsBoolean()
  @IsOptional()
  status?: boolean;

  @IsOptional()
  @ValidateNested()
  @Type(() => CreateSubcategoriaNivel1Dto)
  subcategoriaNivel1?: CreateSubcategoriaNivel1Dto;
}


