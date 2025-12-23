import {
  IsString,
  IsOptional,
  IsBoolean,
  IsInt,
  IsNumber,
  Min,
} from 'class-validator';

export class UpdateProdutoDto {
  @IsString()
  @IsOptional()
  nome?: string;

  @IsString()
  @IsOptional()
  descricao?: string;

  @IsString()
  @IsOptional()
  sku?: string;

  @IsString()
  @IsOptional()
  codigoBarras?: string;

  @IsNumber()
  @IsOptional()
  @Min(0)
  preco?: number;

  @IsNumber()
  @IsOptional()
  @Min(0)
  precoPromocional?: number;

  @IsBoolean()
  @IsOptional()
  status?: boolean;

  @IsInt()
  @IsOptional()
  categoriaId?: number;

  @IsInt()
  @IsOptional()
  subcategoriaNivel1Id?: number;

  @IsInt()
  @IsOptional()
  subcategoriaNivel2Id?: number;

  @IsInt()
  @IsOptional()
  subcategoriaNivel3Id?: number;
}


