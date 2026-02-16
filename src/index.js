import { app } from './app.js';
import { config } from './config/index.js';

app.listen(config.port, () => {
  console.log(`manipula-env rodando em http://localhost:${config.port}`);
});
