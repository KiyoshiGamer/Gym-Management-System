import { Router, type NextFunction, type Request, type Response } from "express";
import { verifyToken } from "../services/authService";
import {
  fetchGymSettings,
  restoreDefaultSettings,
  updateGymSettings,
} from "../services/settingsService";

export const settingsRouter = Router();

function requireAuth(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
  if (!token || !verifyToken(token)) {
    res.status(401).json({ success: false, error: "Unauthorized" });
    return;
  }
  next();
}

settingsRouter.use(requireAuth);

settingsRouter.get("/", (_req, res) => {
  const result = fetchGymSettings();
  res.status(result.status).json(result.body);
});

settingsRouter.patch("/", (req, res) => {
  const result = updateGymSettings(req.body);
  res.status(result.status).json(result.body);
});

settingsRouter.post("/reset", (_req, res) => {
  const result = restoreDefaultSettings();
  res.status(result.status).json(result.body);
});
