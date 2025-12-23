import { IsString, IsOptional, IsBoolean } from 'class-validator';

export class UpdateLojaDto {
  @IsString()
  @IsOptional()
  nome?: string;

  @IsString()
  @IsOptional()
  tipo?: string;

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













