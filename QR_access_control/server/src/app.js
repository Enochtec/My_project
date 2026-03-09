const express = require("express");
const cors = require("cors");
const userRoutes = require("./routes/userRoutes");
const scanRoutes = require("./routes/scanRoutes");
const reportRoutes = require("./routes/reportRoutes");

const app = express();

app.use(
  cors({
    origin: process.env.CORS_ORIGIN || "http://localhost:5173",
  }),
);
app.use(express.json({ limit: "5mb" }));

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", service: "qr-access-control-api" });
});

app.use("/api/users", userRoutes);
app.use("/api/scans", scanRoutes);
app.use("/api/reports", reportRoutes);

app.use((error, _req, res, _next) => {
  res.status(500).json({ message: "Internal server error", error: error.message });
});

module.exports = app;
