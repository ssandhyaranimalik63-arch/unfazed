import express from "express";

import auth from "../middleware/authMiddleware.js";

import {
  createPaymentOrder,
  verifyPayment,
  handleRazorpayWebhook,
  downloadInvoice
} from "../controllers/paymentController.js";

const router = express.Router();

// Create payment order
router.post("/create-order", auth, createPaymentOrder);

// Verify payment
router.post("/verify", auth, verifyPayment);

// Download payment invoice
router.get("/:paymentId/invoice", auth, downloadInvoice);

export default router;