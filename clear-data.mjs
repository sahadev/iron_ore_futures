import mysql from "mysql2/promise";

const DATABASE_URL = process.env.DATABASE_URL;
const connection = await mysql.createConnection(DATABASE_URL);

console.log("Clearing existing data...");

await connection.execute("DELETE FROM futures_prices");
await connection.execute("DELETE FROM fundamental_factors");
await connection.execute("DELETE FROM price_predictions");
await connection.execute("DELETE FROM price_anomalies");
await connection.execute("DELETE FROM trading_advices");

console.log("Data cleared successfully!");
await connection.end();
