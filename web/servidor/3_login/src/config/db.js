import { MongoClient } from "mongodb";

const client = new MongoClient(process.env.MONGODB_URI);
let db;

export async function conectarDB() {
  await client.connect();
  await client.db("admin").command({ ping: 1 });
  db = client.db("moray");
  console.log("Conectado a MongoDB Atlas");
  return db;
}

export function obtenerDB() {
  return db;
}
