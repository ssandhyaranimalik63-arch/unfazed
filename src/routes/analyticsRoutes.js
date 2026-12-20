import express from "express";
import auth from "../middleware/authMiddleware.js";

import {
  getDashboardAnalytics
} from "../controllers/analyticsController.js";

const router = express.Router();

router.get("/", auth, getDashboardAnalytics);

export default router;
