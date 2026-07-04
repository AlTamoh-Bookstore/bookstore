import { env } from './env.js';
import { initSchema } from './db/connection.js';
import { app } from './app.js';

initSchema();

app.listen(env.port, () => {
  console.log(`Maktabat Tumouh API listening on http://localhost:${env.port}`);
});
