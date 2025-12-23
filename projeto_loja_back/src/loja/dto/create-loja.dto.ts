import { IsString, IsNotEmpty, IsOptional, IsBoolean } from 'class-validator';

export class CreateLojaDto {
  @IsString()
  @IsNotEmpty()
  nome: string;

  @IsString()
  @IsNotEmpty()
  tipo: string; // FISICA | ONLINE

  @IsString()
  @IsOptional()
  endereco?: string;

  @IsString()
  @IsOptional()
  horarioFuncionamento?: string;

  @IsBoolean()
  @IsOptional()
  status?: boolean;
}













