import { Router, type NextFunction, type Request, type Response } from "express";
import { verifyToken } from "../services/authService";
import {
  getDashboardOverview,
  recordMemberCheckIn,
  updateClassBooking,
} from "../services/dashboardService";

export const dashboardRouter = Router();

function requireAuth(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
  if (!token || !verifyToken(token)) {
    res.status(401).json({ success: false, error: "Unauthorized" });
    return;
  }
  next();
}

dashboardRouter.use(requireAuth);

dashboardRouter.get("/overview", (_req, res) => {
  res.json({ success: true, data: getDashboardOverview() });
});

dashboardRouter.post("/check-ins", (req, res) => {
  const memberName = typeof req.body?.memberName === "string" ? req.body.memberName : "";
  const membershipTier = req.body?.membershipTier;

  if (!memberName.trim()) {
    res.status(400).json({ success: false, error: "Member name is required" });
    return;
  }

  const checkIn = recordMemberCheckIn(memberName, membershipTier);
  res.status(201).json({
    success: true,
    checkIn,
    data: getDashboardOverview(),
  });
});

dashboardRouter.post("/classes/:id/booking", (req, res) => {
  const action = req.body?.action;
  if (action !== "enroll" && action !== "cancel") {
    res.status(400).json({ success: false, error: "Invalid booking action" });
    return;
  }

  try {
    const session = updateClassBooking(req.params.id, action);
    res.json({
      success: true,
      session,
      data: getDashboardOverview(),
    });
  } catch (err: any) {
    if (err?.message === "CLASS_NOT_FOUND") {
      res.status(404).json({ success: false, error: "Class session not found" });
      return;
    }
    if (err?.message === "CLASS_FULL") {
      res.status(409).json({ success: false, error: "Class is already at full capacity" });
      return;
    }
    if (err?.message === "CLASS_EMPTY") {
      res.status(409).json({ success: false, error: "No enrollments to cancel" });
      return;
    }
    res.status(500).json({ success: false, error: "Failed to update class booking" });
  }
});
