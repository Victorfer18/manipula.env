import express from 'express';
import { envRoutes } from './routes/env.routes.js';

const app = express();

app.use(express.json());
app.use('/env', envRoutes);

app.get('/', (req, res) => {
  res.json({
    name: 'manipula-env',
    description: 'API CRUD para arquivos .env',
    endpoints: {
      'GET /env': 'Lista todas as variáveis',
      'GET /env/:key': 'Obtém uma variável',
      'POST /env': 'Cria variável (body: { key, value })',
      'PUT /env/:key': 'Atualiza variável (body: { value })',
      'DELETE /env/:key': 'Remove variável',
    },
    query: '?file=.env.local para usar outro arquivo',
  });
});

export { app };
