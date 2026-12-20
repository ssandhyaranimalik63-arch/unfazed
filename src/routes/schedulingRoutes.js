import express from "express";

import auth from "../middleware/authMiddleware.js";

import {
  createAvailability,
  getAllAvailability,
  scheduleSession,
  getAllSessions,
  cancelSession
} from "../controllers/schedulingController.js";

const router = express.Router();

// Therapist availability
router.post("/availability", auth, createAvailability);
router.get("/availability", auth, getAllAvailability);

// Session booking and management
router.post("/sessions", auth, scheduleSession);
router.get("/sessions", auth, getAllSessions);

// Cancel session
router.patch("/sessions/:id/cancel", auth, cancelSession);

export default router;