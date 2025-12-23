# CMS Loja de Roupas - Backend

## Instalação

1. Instale as dependências:
```bash
npm install
```

2. Configure o arquivo `.env` na raiz do projeto (copie de `.env.example` se necessário)

3. Gere o cliente Prisma:
```bash
npm run prisma:generate
```

4. Execute as migrations:
```bash
npm run prisma:migrate
```

5. Inicie o servidor:
```bash
npm run start:dev
```

## Credenciais padrão

- Username: `admin`
- Password: `admin123`

## Estrutura do Projeto

- `src/auth` - Autenticação JWT
- `src/categoria` - CRUD de categorias
- `src/produto` - CRUD de produtos
- `src/loja` - CRUD de lojas
- `src/estoque` - Gerenciamento de estoque
- `src/log` - Sistema de logs
- `src/dashboard` - Endpoints do dashboard
- `src/external` - Serviços externos mock













