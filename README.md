# Store Management Dashboard

Frontend em Next.js 14 que consome:

- API da loja (`NEXT_PUBLIC_API_BASE_URL`, ex.: http://localhost:8090)
- API de autenticação (`NEXT_PUBLIC_AUTH_BASE_URL`, ex.: http://localhost:8089)

## Pré‑requisitos

- Node 18+ com Corepack (para `pnpm`)
- Docker + Docker Compose (para rodar a versão containerizada)

## Variáveis

| Variável | Uso | Padrão |
| --- | --- | --- |
| `NEXT_PUBLIC_API_BASE_URL` | Base para `/api/**` (filiais/ferramentas/materiais) | `http://localhost:8090` |
| `NEXT_PUBLIC_AUTH_BASE_URL` | Base para `/auth/**` (login) | `http://localhost:8089` |
| `HOST_PORT` | Porta exposta quando usa Docker | `3001` |
| `PORT` | Porta interna do Next | `3000` |

Crie um `.env.local` se quiser sobrescrever esses valores no desenvolvimento local.

## Desenvolvimento local

```bash
cd store-management-dashboard
npx pnpm install
npx pnpm dev --port 3000
```

Abra http://localhost:3000. O comando `pnpm build && pnpm start -p 3000` gera e serve a versão de produção.

## Via Docker

```bash
cd store-management-dashboard
HOST_PORT=8084 \
NEXT_PUBLIC_API_BASE_URL=http://localhost:8090 \
NEXT_PUBLIC_AUTH_BASE_URL=http://localhost:8089 \
docker compose up -d --build
```

O dashboard ficará em http://localhost:8084. Para encerrar: `docker compose down`.

## Fluxo

1. Faça login em `/login` com credenciais criadas via API da loja. O front chama `POST /auth/login` e armazena o JWT.
2. A partir do dashboard é possível gerenciar filiais, ferramentas e materiais; as tabelas usam o token via `Authorization: Bearer ...`.

## Testes

O projeto utiliza **Vitest** como framework de testes com **Testing Library** para testes de componentes React.

### Comandos de Teste

```bash
# Executar testes em modo watch (desenvolvimento)
npm test

# Executar testes uma unica vez
npm run test:run

# Executar testes com relatorio de cobertura
npm run test:coverage
```

### Tipos de Testes

O projeto possui tres categorias de testes:

#### 1. Testes Unitarios

Localizados em `tests/unit/`, testam funcoes e componentes isoladamente.

```
tests/unit/
  ├── api.test.ts           # Testes do cliente API
  ├── utils.test.ts         # Testes de funcoes utilitarias
  └── use-auth.test.tsx     # Testes do hook de autenticacao
```

**Exemplo de execucao:**
```bash
npm run test:run -- tests/unit/utils.test.ts
```

#### 2. Testes Parametrizados

Localizados em `tests/unit/`, utilizam `it.each()` e `describe.each()` para testar multiplos cenarios com diferentes entradas.

```
tests/unit/
  ├── api.parameterized.test.ts     # Testes parametrizados da API
  └── utils.parameterized.test.ts   # Testes parametrizados de utils
```

**Exemplo de teste parametrizado:**
```typescript
it.each([
  [{ login: 'admin', senha: '123' }, { token: 'abc' }, 'admin'],
  [{ login: 'user', senha: '456' }, { token: 'def' }, 'usuario'],
])('deve autenticar %s', async (credentials, response, description) => {
  // teste
})
```

**Exemplo de execucao:**
```bash
npm run test:run -- tests/unit/api.parameterized.test.ts
```

#### 3. Testes de Integracao

Localizados em `tests/integration/`, testam a interacao entre multiplos componentes e sistemas.

```
tests/integration/
  ├── auth-flow.test.tsx        # Fluxo completo de autenticacao
  └── register-dialog.test.tsx  # Integracao do dialog de registro
```

**Exemplo de execucao:**
```bash
npm run test:run -- tests/integration/
```

### Estrutura de Testes

```
tests/
  ├── setup.ts                    # Configuracao global dos testes
  ├── unit/                       # Testes unitarios e parametrizados
  │   ├── api.test.ts
  │   ├── api.parameterized.test.ts
  │   ├── utils.test.ts
  │   ├── utils.parameterized.test.ts
  │   └── use-auth.test.tsx
  └── integration/                # Testes de integracao
      ├── auth-flow.test.tsx
      └── register-dialog.test.tsx
```

### Cobertura de Testes

Para gerar relatorio de cobertura:

```bash
npm run test:coverage
```

O relatorio sera gerado em:
- Terminal (texto)
- `coverage/` (HTML e JSON)

---

## Testes Selenium (E2E)

Para satisfazer o pedido do Selenium, rodar o dashboard e executar o script que cria uma filial temporária e autentica via UI:

```bash
cd front-construcao
HOST_PORT=8084 \
NEXT_PUBLIC_API_BASE_URL=http://localhost:8090 \
NEXT_PUBLIC_AUTH_BASE_URL=http://localhost:8089 \
docker compose up -d --build
npx pnpm approve-builds
npx pnpm selenium:test
```

Para rodar o teste com o navegador visível (modo debug):

```bash
SELENIUM_HEADLESS=false npx pnpm selenium:test
```

O teste cria um usuário temporário, faz login via UI, navega por todas as telas (Dashboard, Filiais, Ferramentas, Materiais), testa modais e dropdowns, e finaliza com logout. O resumo no terminal mostra quantos testes passaram/falharam.

### Dica para o erro `Cannot find package 'chromedriver'`

Se o comando acima falhar com `ERR_MODULE_NOT_FOUND: Cannot find package 'chromedriver'`, instale as dependências antes:

```bash
cd front-construcao
npx pnpm install
SELENIUM_HEADLESS=false npx pnpm selenium:test
```

Pré‑requisitos para o teste rodar: ter o Google Chrome instalado, as APIs ligadas (porta `8090` por padrão) e o dashboard acessível (`8084` se usar o Docker Compose mostrado acima).
