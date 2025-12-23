import { IsInt, IsOptional, IsString, Min, IsArray, ArrayMinSize } from 'class-validator';

export class UpdateEstoqueDto {
  @IsInt()
  @IsOptional()
  produtoId?: number;

  @IsArray()
  @IsOptional()
  @IsString({ each: true })
  lojaIds?: string[];

  @IsArray()
  @IsOptional()
  @IsString({ each: true })
  cores?: string[];

  @IsArray()
  @IsOptional()
  @IsString({ each: true })
  tamanhos?: string[];

  @IsInt()
  @IsOptional()
  @Min(0)
  quantidade?: number;
}


