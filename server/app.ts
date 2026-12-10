import express from "express";
import { attendanceRouter } from "./routes/attendanceRoutes";
import { authRouter } from "./routes/authRoutes";
import { dashboardRouter } from "./routes/dashboardRoutes";
import { equipmentRouter } from "./routes/equipmentRoutes";
import { memberRouter } from "./routes/memberRoutes";
import { paymentRouter } from "./routes/paymentRoutes";
import { profileRouter } from "./routes/profileRoutes";
import { reportRouter } from "./routes/reportRoutes";
import { settingsRouter } from "./routes/settingsRoutes";
import { trainerRouter } from "./routes/trainerRoutes";
import { userRouter } from "./routes/userRoutes";

export function createApp() {
  const app = express();

  app.use(express.json());

  app.get("/api/health", (_req, res) => {
    res.json({ ok: true });
  });

  app.use("/api/auth", authRouter);
  app.use("/api/profile", profileRouter);
  app.use("/api/dashboard", dashboardRouter);
  app.use("/api/users", userRouter);
  app.use("/api/members", memberRouter);
  app.use("/api/payments", paymentRouter);
  app.use("/api/reports", reportRouter);
  app.use("/api/trainers", trainerRouter);
  app.use("/api/equipment", equipmentRouter);
  app.use("/api/settings", settingsRouter);
  app.use("/api/attendance", attendanceRouter);

  return app;
}
