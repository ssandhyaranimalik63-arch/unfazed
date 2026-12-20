import express from "express";
import auth from "../middleware/authMiddleware.js";

import {
  getMyNotifications,
  markNotificationAsRead
} from "../controllers/notificationController.js";

const router = express.Router();

router.get("/", auth, getMyNotifications);

router.patch("/:id/read", auth, markNotificationAsRead);

export default router;