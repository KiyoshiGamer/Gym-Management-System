import { Router, type NextFunction, type Request, type Response } from "express";
import { verifyToken } from "../services/authService";
import { getProfile, updateProfile } from "../services/profileService";

export const profileRouter = Router();

function requireAuth(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
  const payload = token ? verifyToken(token) : null;
  if (!payload || typeof payload.sub !== "string" || !payload.sub) {
    res.status(401).json({ success: false, error: "Unauthorized" });
    return;
  }
  res.locals.userId = payload.sub;
  next();
}

profileRouter.use(requireAuth);

profileRouter.get("/", (_req, res) => {
  const result = getProfile(String(res.locals.userId));
  res.status(result.status).json(result.body);
});

profileRouter.patch("/", (req, res) => {
  const result = updateProfile(String(res.locals.userId), req.body);
  res.status(result.status).json(result.body);
});
