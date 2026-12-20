import express from "express";
import auth from "../middleware/authMiddleware.js";

import {
  getSubscriptionTiers,
  getMySubscription
} from "../controllers/subscriptionController.js";

const router = express.Router();

// Get all available subscription plans
router.get("/tiers", auth, getSubscriptionTiers);

// Get logged-in therapist subscription
router.get("/my-subscription", auth, getMySubscription);

export default router;