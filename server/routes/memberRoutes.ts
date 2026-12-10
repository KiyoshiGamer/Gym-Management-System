import { Router, type NextFunction, type Request, type Response } from "express";
import { verifyToken } from "../services/authService";
import { addMember, editMember, getMembers, removeMember } from "../services/memberService";

export const memberRouter = Router();

function requireAuth(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
  if (!token || !verifyToken(token)) {
    res.status(401).json({ success: false, error: "Unauthorized" });
    return;
  }
  next();
}

memberRouter.use(requireAuth);

memberRouter.get("/", (_req, res) => {
  const result = getMembers();
  res.status(result.status).json(result.body);
});

memberRouter.post("/", (req, res) => {
  const result = addMember(req.body);
  res.status(result.status).json(result.body);
});

memberRouter.patch("/:id", (req, res) => {
  const result = editMember(req.params.id, req.body);
  res.status(result.status).json(result.body);
});

memberRouter.delete("/:id", (req, res) => {
  const result = removeMember(req.params.id);
  res.status(result.status).json(result.body);
});
