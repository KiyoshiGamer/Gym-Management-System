import { Router, type NextFunction, type Request, type Response } from "express";
import { verifyToken } from "../services/authService";
import { getAttendance, handleCheckIn, handleCheckOut } from "../services/attendanceService";

export const attendanceRouter = Router();

function requireAuth(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
  if (!token || !verifyToken(token)) {
    res.status(401).json({ success: false, error: "Unauthorized" });
    return;
  }
  next();
}

attendanceRouter.use(requireAuth);

attendanceRouter.get("/", (req, res) => {
  const result = getAttendance({ date: req.query.date, status: req.query.status });
  res.status(result.status).json(result.body);
});

attendanceRouter.post("/check-in", (req, res) => {
  const result = handleCheckIn(req.body);
  res.status(result.status).json(result.body);
});

attendanceRouter.post("/:id/check-out", (req, res) => {
  const result = handleCheckOut(req.params.id, req.body);
  res.status(result.status).json(result.body);
});
