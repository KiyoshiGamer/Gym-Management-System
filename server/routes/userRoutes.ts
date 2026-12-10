import { Router, type NextFunction, type Request, type Response } from "express";
import { verifyToken } from "../services/authService";
import { addUser, editUser, getUsers, removeUser } from "../services/userService";

export const userRouter = Router();

function requireAuth(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
  if (!token || !verifyToken(token)) {
    res.status(401).json({ success: false, error: "Unauthorized" });
    return;
  }
  next();
}

userRouter.use(requireAuth);

userRouter.get("/", (_req, res) => {
  const result = getUsers();
  res.status(result.status).json(result.body);
});

userRouter.post("/", (req, res) => {
  const result = addUser(req.body);
  res.status(result.status).json(result.body);
});

userRouter.patch("/:id", (req, res) => {
  const result = editUser(req.params.id, req.body);
  res.status(result.status).json(result.body);
});

userRouter.delete("/:id", (req, res) => {
  const result = removeUser(req.params.id);
  res.status(result.status).json(result.body);
});
