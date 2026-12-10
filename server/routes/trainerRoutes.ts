import { Router, type NextFunction, type Request, type Response } from "express";
import { verifyToken } from "../services/authService";
import {
  addTrainer,
  editTrainer,
  getTrainerDetail,
  getTrainers,
  removeTrainer,
} from "../services/trainerService";

export const trainerRouter = Router();

function requireAuth(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
  if (!token || !verifyToken(token)) {
    res.status(401).json({ success: false, error: "Unauthorized" });
    return;
  }
  next();
}

trainerRouter.use(requireAuth);

trainerRouter.get("/", (_req, res) => {
  const result = getTrainers();
  res.status(result.status).json(result.body);
});

trainerRouter.get("/:id", (req, res) => {
  const result = getTrainerDetail(req.params.id);
  res.status(result.status).json(result.body);
});

trainerRouter.post("/", (req, res) => {
  const result = addTrainer(req.body);
  res.status(result.status).json(result.body);
});

trainerRouter.patch("/:id", (req, res) => {
  const result = editTrainer(req.params.id, req.body);
  res.status(result.status).json(result.body);
});

trainerRouter.delete("/:id", (req, res) => {
  const result = removeTrainer(req.params.id);
  res.status(result.status).json(result.body);
});
