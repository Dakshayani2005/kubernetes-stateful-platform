const express = require("express");
const { Client } = require("pg");

const app = express();
const port = 3000;

const client = new Client({
  host: process.env.DB_HOST || "postgres",
  user: process.env.DB_USER || "admin",
  password: process.env.DB_PASSWORD || "admin123",
  database: process.env.DB_NAME || "appdb",
});

async function start() {
  try {
    await client.connect();

    await client.query(`
      CREATE TABLE IF NOT EXISTS visits (
        id SERIAL PRIMARY KEY,
        ts TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    app.get("/", async (req, res) => {
      const result = await client.query(
        "INSERT INTO visits DEFAULT VALUES RETURNING id"
      );
      res.send(`Visit ID: ${result.rows[0].id}`);
    });

    app.listen(port, "0.0.0.0", () => {
      console.log(`Web app running on 0.0.0.0:${port}`);
    });

  } catch (err) {
    console.error("Startup error:", err);
    process.exit(1);
  }
}

start();
