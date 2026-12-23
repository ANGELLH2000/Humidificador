import 'dotenv/config';
import { conectarDB } from './config/db.js';

try {
  await conectarDB();
} catch (error) {
  console.error('No se pudo conectar a MongoDB:', error.message);
  process.exit(1);
}
