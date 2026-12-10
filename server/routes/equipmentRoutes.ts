import { Router, type NextFunction, type Request, type Response } from "express";
import { verifyToken } from "../services/authService";
import {
  addEquipment,
  editEquipment,
  getEquipmentList,
  removeEquipment,
} from "../services/equipmentService";

export const equipmentRouter = Router();

function requireAuth(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
  if (!token || !verifyToken(token)) {
    res.status(401).json({ success: false, error: "Unauthorized" });
    return;
  }
  next();
}

equipmentRouter.use(requireAuth);

equipmentRouter.get("/", (_req, res) => {
  const result = getEquipmentList();
  res.status(result.status).json(result.body);
});

equipmentRouter.post("/", (req, res) => {
  const result = addEquipment(req.body);
  res.status(result.status).json(result.body);
});

equipmentRouter.patch("/:id", (req, res) => {
  const result = editEquipment(req.params.id, req.body);
  res.status(result.status).json(result.body);
});

equipmentRouter.delete("/:id", (req, res) => {
  const result = removeEquipment(req.params.id);
  res.status(result.status).json(result.body);
});
