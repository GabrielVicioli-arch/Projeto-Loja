import { IsInt, IsNotEmpty, IsString, Min, IsArray, ArrayMinSize } from 'class-validator';

export class CreateEstoqueDto {
  @IsInt()
  @IsNotEmpty()
  produtoId: number;

  @IsArray()
  @ArrayMinSize(1)
  @IsInt({ each: true })
  lojaIds: number[];

  @IsArray()
  @ArrayMinSize(1)
  @IsString({ each: true })
  cores: string[];

  @IsArray()
  @ArrayMinSize(1)
  @IsString({ each: true })
  tamanhos: string[];

  @IsInt()
  @Min(0)
  quantidade: number;
}


