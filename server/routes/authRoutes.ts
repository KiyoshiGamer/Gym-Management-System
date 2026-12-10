import { Router } from "express";
import { authenticateUser, registerUser } from "../services/authService";

export const authRouter = Router();

authRouter.post("/login", (req, res) => {
  const result = authenticateUser(req.body);
  res.status(result.status).json(result.body);
});

authRouter.post("/register", (req, res) => {
  const result = registerUser(req.body);
  res.status(result.status).json(result.body);
});
