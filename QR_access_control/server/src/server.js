require("dotenv").config();
const app = require("./app");
const pool = require("./config/db");

const PORT = Number(process.env.PORT || 4000);

async function start() {
  try {
    await pool.query("SELECT 1");
    app.listen(PORT, () => {
      // Startup log helps verify DB + API are ready in one place.
      console.log(`Backend running at http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Failed to connect to PostgreSQL:", error.message);
    process.exit(1);
  }
}

start();
