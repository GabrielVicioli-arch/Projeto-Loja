import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  // Usuário mock simples - em produção usar banco de dados
  // Senha padrão: admin123
  private readonly usuarios = [
    {
      id: 1,
      username: 'admin',
      // Hash da senha 'admin123'
      password: '$2b$10$49GxeXPfwXGXNweWRBjnk.iDsnx.JAG3X/uPeq3RTrWwv.WTc3n.K',
      nome: 'Administrador',
    },
  ];

  constructor(private jwtService: JwtService) {}

  async validarUsuario(username: string, password: string): Promise<any> {
    const usuario = this.usuarios.find((u) => u.username === username);
    if (!usuario) {
      return null;
    }

    const senhaValida = await bcrypt.compare(password, usuario.password);
    if (!senhaValida) {
      return null;
    }

    const { password: _, ...result } = usuario;
    return result;
  }

  async login(user: any) {
    const payload = { username: user.username, sub: user.id };
    return {
      access_token: this.jwtService.sign(payload),
      user: {
        id: user.id,
        username: user.username,
        nome: user.nome,
      },
    };
  }

  async validateToken(token: string) {
    try {
      return this.jwtService.verify(token);
    } catch {
      throw new UnauthorizedException('Token inválido');
    }
  }
}
