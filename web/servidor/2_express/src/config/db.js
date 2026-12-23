import { MongoClient } from "mongodb";

let db;

export async function conectarDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("Falta MONGODB_URI en el archivo .env");
  }

  const client = new MongoClient(uri);
  await client.connect();
  await client.db("admin").command({ ping: 1 });
  db = client.db("moray");
  console.log("Conectado a MongoDB Atlas");
  return db;
}

export function obtenerDB() {
  return db;
}
