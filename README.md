# manipula-env

API HTTP para CRUD completo de arquivos `.env`. Permite criar, ler, atualizar e remover variáveis de ambiente via rotas REST, sem precisar editar o arquivo manualmente no servidor.

## Arquitetura

```
src/
├── config/         # Configurações (porta, caminhos)
├── services/       # Lógica de negócio (parsing, CRUD no arquivo)
├── controllers/    # Tratamento de requisições HTTP
├── routes/         # Definição das rotas REST
├── app.js          # Configuração do Express
└── index.js        # Entry point
```

## Instalação

```bash
npm install
```

## Execução

**Produção:**
```bash
npm start
```

**Desenvolvimento (com nodemon):**
```bash
npm run dev
# ou
npx nodemon src/index.js
```

A API sobe em `http://localhost:3000` (ou na porta definida em `PORT`).

---

## Rotas

| Método | Rota | Descrição |
|--------|------|-----------|
| GET | `/env` | Lista todas as variáveis |
| GET | `/env/:key` | Obtém uma variável específica |
| POST | `/env` | Cria nova variável |
| PUT | `/env/:key` | Atualiza variável existente |
| DELETE | `/env/:key` | Remove variável |

### Parâmetro `file` (query)

Use `?file=.env.local` (ou outro nome) para manipular arquivos diferentes do `.env` padrão.

---

## Exemplos

### Listar todas as variáveis
```bash
curl http://localhost:3000/env
```

### Obter uma variável
```bash
curl http://localhost:3000/env/DATABASE_URL
```

### Criar variável
```bash
curl -X POST http://localhost:3000/env \
  -H "Content-Type: application/json" \
  -d '{"key":"DATABASE_URL","value":"postgres://localhost/mydb"}'
```

### Atualizar variável
```bash
curl -X PUT http://localhost:3000/env/DATABASE_URL \
  -H "Content-Type: application/json" \
  -d '{"value":"postgres://novo-host/db"}'
```

### Remover variável
```bash
curl -X DELETE http://localhost:3000/env/DEBUG
```

### Usar outro arquivo (.env.local, .env.production)
```bash
curl http://localhost:3000/env?file=.env.local
curl -X POST "http://localhost:3000/env?file=.env.production" \
  -H "Content-Type: application/json" \
  -d '{"key":"NODE_ENV","value":"production"}'
```

---

## Respostas

**Sucesso (200/201):**
```json
{"key":"API_KEY","value":"minha-chave"}
```

**Erro (4xx/5xx):**
```json
{"error":"Variável \"X\" não encontrada"}
```

---

## Variável de ambiente

| Variável | Descrição |
|----------|-----------|
| `PORT` | Porta do servidor (padrão: 3000) |
