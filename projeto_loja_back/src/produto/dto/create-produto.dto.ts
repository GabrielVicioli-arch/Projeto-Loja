import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsBoolean,
  IsInt,
  IsNumber,
  Min,
} from 'class-validator';

export class CreateProdutoDto {
  @IsString()
  @IsNotEmpty()
  nome: string;

  @IsString()
  @IsNotEmpty()
  descricao: string;

  @IsString()
  @IsNotEmpty()
  sku: string;

  @IsString()
  @IsOptional()
  codigoBarras?: string;

  @IsNumber()
  @Min(0)
  preco: number;

  @IsNumber()
  @IsOptional()
  @Min(0)
  precoPromocional?: number;

  @IsBoolean()
  @IsOptional()
  status?: boolean;

  @IsInt()
  @IsNotEmpty()
  categoriaId: number;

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


