import express from "express";
import cors from "cors";

import authRoutes from "./src/routes/authRoutes.js";
import clientRoutes from "./src/routes/clientRoutes.js";
import therapistRoutes from "./src/routes/therapistRoutes.js";
import schedulingRoutes from "./src/routes/schedulingRoutes.js";
import noteRoutes from "./src/routes/noteRoutes.js";
import paymentRoutes from "./src/routes/paymentRoutes.js";
import analyticsRoutes from "./src/routes/analyticsRoutes.js";
import chatRoutes from "./src/routes/chatRoutes.js";
import notificationRoutes from "./src/routes/notificationRoutes.js";
import subscriptionRoutes from "./src/routes/subscriptionRoutes.js";

import {
  handleRazorpayWebhook
} from "./src/controllers/paymentController.js";

const app = express();

app.use(cors());

// Webhook must receive the original raw request body.
app.post(
  "/api/payments/webhook",
  express.raw({ type: "application/json" }),
  handleRazorpayWebhook
);

app.use(express.json());

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/clients", clientRoutes);
app.use("/api/therapists", therapistRoutes);
app.use("/api/scheduling", schedulingRoutes);
app.use("/api/notes", noteRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/analytics", analyticsRoutes);
app.use("/api/chat", chatRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/subscriptions", subscriptionRoutes);

// Home route
app.get("/", (req, res) => {
  res.send("Unfazed Backend is running!");
});

// Unknown routes
app.use((req, res) => {
  res.status(404).json({
    message: "Route not found"
  });
});

export default app;