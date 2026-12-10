import { Router, type NextFunction, type Request, type Response } from "express";
import { verifyToken } from "../services/authService";
import { generateReportsSummary, parseReportRange } from "../services/reportService";

export const reportRouter = Router();

function requireAuth(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
  if (!token || !verifyToken(token)) {
    res.status(401).json({ success: false, error: "Unauthorized" });
    return;
  }
  next();
}

reportRouter.use(requireAuth);

reportRouter.get("/summary", (req, res) => {
  const range = parseReportRange(req.query.range);
  res.json({
    success: true,
    data: generateReportsSummary(range),
  });
});
