const path = require('node:path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 16) {
  console.error('Configure JWT_SECRET com ao menos 16 caracteres em api/.env');
  process.exit(1);
}

const app = require('./app');
const porta = Number(process.env.PORT) || 3001;
app.listen(porta, () => {
  console.log(`NexoVagas disponível em http://localhost:${porta}`);
});
