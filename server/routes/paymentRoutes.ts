import { Router, type NextFunction, type Request, type Response } from "express";
import { verifyToken } from "../services/authService";
import { changePaymentStatus, getPayments, recordPayment } from "../services/paymentService";

export const paymentRouter = Router();

function requireAuth(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
  if (!token || !verifyToken(token)) {
    res.status(401).json({ success: false, error: "Unauthorized" });
    return;
  }
  next();
}

paymentRouter.use(requireAuth);

paymentRouter.get("/", (_req, res) => {
  const result = getPayments();
  res.status(result.status).json(result.body);
});

paymentRouter.post("/", (req, res) => {
  const result = recordPayment(req.body);
  res.status(result.status).json(result.body);
});

paymentRouter.patch("/:id/status", (req, res) => {
  const result = changePaymentStatus(req.params.id, req.body?.status);
  res.status(result.status).json(result.body);
});
