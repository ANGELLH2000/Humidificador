import { MongoClient } from 'mongodb';

export async function conectarDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('Falta MONGODB_URI en el archivo .env');
  }

  const cliente = new MongoClient(uri);
  await cliente.connect();

  // Prueba rápida: le pide al servidor que responda
  await cliente.db('admin').command({ ping: 1 });
  console.log('Conectado a MongoDB Atlas');

  return cliente.db('moray');
}
