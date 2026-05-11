import "dotenv/config";
import express from "express";
import cors from "cors";
import { config } from "./config.js";
import { initSchema } from "./db/index.js";
import authRoutes from "./routes/auth.js";
import horsesRoutes from "./routes/horses.js";
import usersRoutes from "./routes/users.js";
import jobsRoutes from "./routes/jobs.js";
import { startScheduler } from "./jobs/scheduler.js";

initSchema();

const app = express();
app.use(cors({ origin: config.frontendUrl, credentials: true }));
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/horses", horsesRoutes);
app.use("/api/users", usersRoutes);
app.use("/api/jobs", jobsRoutes);

app.get("/api/health", (_, res) => res.json({ ok: true }));

startScheduler();

app.listen(config.port, () => {
  console.log(`Horse Racing Alerts API running on http://localhost:${config.port}`);
});
