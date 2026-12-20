import PDFDocument from "pdfkit";
import Razorpay from "razorpay";
import crypto from "crypto";

import Payment from "../models/payment.js";
import Session from "../models/session.js";
import Package from "../models/package.js";
import ClientPackage from "../models/clientPackage.js";
import Therapist from "../models/therapist.js";
import Notification from "../models/Notification.js";
import SubscriptionTierConfig from "../models/SubscriptionTierConfig,js";

const getRazorpayInstance = () => {
  const key_id = process.env.RAZORPAY_KEY_ID;
  const key_secret = process.env.RAZORPAY_KEY_SECRET;

  if (!key_id || !key_secret) return null;

  return new Razorpay({ key_id, key_secret });
};

// Assign client package only once
const assignClientPackage = async (payment) => {
  if (!payment.package) return;

  const existing = await ClientPackage.findOne({
    payment: payment._id
  });

  if (existing) return;

  const selectedPackage = await Package.findById(payment.package);

  if (!selectedPackage) {
    throw new Error("Purchased package not found");
  }

  const expiryDate = new Date();
  expiryDate.setDate(
    expiryDate.getDate() + selectedPackage.duration
  );

  try {
    await ClientPackage.create({
      client: payment.client,
      package: selectedPackage._id,
      payment: payment._id,
      sessionsPurchased: selectedPackage.sessionsIncluded,
      sessionsRemaining: selectedPackage.sessionsIncluded,
      purchaseDate: new Date(),
      expiryDate,
      status: "active"
    });
  } catch (error) {
    if (error.code !== 11000) throw error;
  }
};

// Complete payment and activate subscription if applicable
const completePayment = async (payment, paymentId) => {
  if (payment.status === "completed") return;

  // Activate therapist subscription
  if (payment.subscriptionTier) {
    const therapist = await Therapist.findById(payment.therapist);

    const selectedTier = await SubscriptionTierConfig.findById(
      payment.subscriptionTier
    );

    if (!therapist || !selectedTier || !selectedTier.isActive) {
      throw new Error("Therapist or subscription plan not found");
    }

    const currentExpiry =
      therapist.subscriptionStatus === "active" &&
      therapist.subscriptionExpiry &&
      therapist.subscriptionExpiry > new Date()
        ? therapist.subscriptionExpiry
        : new Date();

    const newExpiry = new Date(currentExpiry);

    newExpiry.setDate(
      newExpiry.getDate() + selectedTier.duration
    );

    therapist.subscriptionTier = selectedTier._id;
    therapist.subscriptionStatus = "active";
    therapist.subscriptionExpiry = newExpiry;

    await therapist.save();
  }

  if (payment.session) {
    await Session.findByIdAndUpdate(payment.session, {
      paymentStatus: "paid"
    });
  }

  await assignClientPackage(payment);

  payment.paymentId = paymentId;
  payment.gateway_transaction_id = paymentId;
  payment.status = "completed";

  await payment.save();

  // Send notifications
  try {
    const notifications = [];

    if (payment.client) {
      notifications.push({
        recipient: payment.client,
        recipientModel: "Client",
        title: "Payment Successful",
        message: "Your payment has been received successfully.",
        type: "payment"
      });
    }

    if (payment.therapist) {
      notifications.push({
        recipient: payment.therapist,
        recipientModel: "Therapist",
        title: payment.subscriptionTier
          ? "Subscription Activated"
          : "Payment Received",
        message: payment.subscriptionTier
          ? "Your therapist subscription has been activated."
          : "Your client has completed a payment.",
        type: "payment"
      });
    }

    if (notifications.length > 0) {
      await Notification.create(notifications);
    }
  } catch (error) {
    console.log("Payment notification error:", error.message);
  }
};

// CREATE PAYMENT ORDER
export const createPaymentOrder = async (req, res) => {
  try {
    const razorpay = getRazorpayInstance();

    if (!razorpay) {
      return res.status(503).json({
        success: false,
        message: "Razorpay test keys are not configured"
      });
    }

    const {
      type,
      sessionId,
      packageId,
      therapistId,
      subscriptionTierId
    } = req.body;

    let amount;
    let therapist;
    let session = null;
    let selectedPackage = null;
    let selectedTier = null;
    let clientId = null;

    // Therapist subscription payment
    if (type === "subscription") {
      if (req.user.role !== "therapist") {
        return res.status(403).json({
          success: false,
          message: "Therapist authentication required"
        });
      }

      therapist = await Therapist.findById(req.user.id);

      if (!therapist) {
        return res.status(404).json({
          success: false,
          message: "Therapist not found"
        });
      }

      selectedTier = await SubscriptionTierConfig.findOne({
        _id: subscriptionTierId,
        isActive: true
      });

      if (!selectedTier) {
        return res.status(404).json({
          success: false,
          message: "Active subscription plan not found"
        });
      }

      amount = selectedTier.price;

    } else {
      // Client payment
      if (req.user.role !== "client") {
        return res.status(403).json({
          success: false,
          message: "Client authentication required"
        });
      }

      clientId = req.user.id;

      if (type === "session") {
        session = await Session.findOne({
          _id: sessionId,
          client: clientId,
          paymentStatus: "pending",
          status: "scheduled"
        });

        if (!session) {
          return res.status(404).json({
            success: false,
            message: "Pending session not found"
          });
        }

        therapist = await Therapist.findById(session.therapist);
        amount = session.price;

      } else if (type === "package") {
        selectedPackage = await Package.findOne({
          _id: packageId,
          isActive: true
        });

        if (!selectedPackage) {
          return res.status(404).json({
            success: false,
            message: "Active package not found"
          });
        }

        therapist = await Therapist.findOne({
          _id: therapistId,
          isApproved: true
        });

        amount = selectedPackage.price;

      } else {
        return res.status(400).json({
          success: false,
          message: "Invalid payment type"
        });
      }

      if (!therapist || !therapist.isApproved) {
        return res.status(400).json({
          success: false,
          message: "Approved therapist not found"
        });
      }
    }

    if (!Number.isFinite(amount) || amount <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment amount"
      });
    }

    const amountInPaise = Math.round(amount * 100);

    const order = await razorpay.orders.create({
      amount: amountInPaise,
      currency: "INR",
      receipt: `unfazed_${Date.now()}`
    });

    const platformFee = 0;

    const payment = await Payment.create({
      client: clientId,
      therapist: therapist._id,
      session: session?._id || null,
      package: selectedPackage?._id || null,
      subscriptionTier: selectedTier?._id || null,
      amount: amountInPaise,
      platform_fee: platformFee,
      net_amount: amountInPaise - platformFee,
      orderId: order.id,
      status: "pending"
    });

    return res.status(201).json({
      success: true,
      message: "Payment order created successfully",
      payment,
      order
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Payment order creation failed",
      error: error.message
    });
  }
};

// VERIFY PAYMENT
export const verifyPayment = async (req, res) => {
  try {
    const keySecret = process.env.RAZORPAY_KEY_SECRET;

    if (!keySecret) {
      return res.status(503).json({
        success: false,
        message: "Razorpay is not configured"
      });
    }

    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature
    } = req.body;

    if (
      !razorpay_order_id ||
      !razorpay_payment_id ||
      !razorpay_signature
    ) {
      return res.status(400).json({
        success: false,
        message: "Payment details are required"
      });
    }

    const ownerQuery =
      req.user.role === "therapist"
        ? { therapist: req.user.id }
        : req.user.role === "client"
          ? { client: req.user.id }
          : null;

    if (!ownerQuery) {
      return res.status(403).json({
        success: false,
        message: "Unauthorized user role"
      });
    }

    const payment = await Payment.findOne({
      orderId: razorpay_order_id,
      ...ownerQuery
    });

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: "Payment record not found"
      });
    }

    const body =
      razorpay_order_id + "|" + razorpay_payment_id;

    const expectedSignature = crypto
      .createHmac("sha256", keySecret)
      .update(body)
      .digest("hex");

    const expectedBuffer = Buffer.from(expectedSignature, "hex");
    const receivedBuffer = Buffer.from(razorpay_signature, "hex");

    if (
      expectedBuffer.length !== receivedBuffer.length ||
      !crypto.timingSafeEqual(expectedBuffer, receivedBuffer)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment signature"
      });
    }

    await completePayment(payment, razorpay_payment_id);

    return res.status(200).json({
      success: true,
      message: "Payment verified successfully",
      payment
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Payment verification failed",
      error: error.message
    });
  }
};

// RAZORPAY WEBHOOK
export const handleRazorpayWebhook = async (req, res) => {
  try {
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;

    if (!webhookSecret) {
      return res.status(503).json({
        success: false,
        message: "Webhook secret is not configured"
      });
    }

    const signature = req.headers["x-razorpay-signature"];

    if (!Buffer.isBuffer(req.body) || !signature) {
      return res.status(400).json({
        success: false,
        message: "Invalid webhook request"
      });
    }

    const expectedSignature = crypto
      .createHmac("sha256", webhookSecret)
      .update(req.body)
      .digest("hex");

    const expectedBuffer = Buffer.from(expectedSignature, "hex");
    const receivedBuffer = Buffer.from(signature, "hex");

    if (
      expectedBuffer.length !== receivedBuffer.length ||
      !crypto.timingSafeEqual(expectedBuffer, receivedBuffer)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid webhook signature"
      });
    }

    const eventData = JSON.parse(req.body.toString("utf8"));
    const event = eventData.event;

    const gatewayPayment =
      eventData.payload?.payment?.entity;

    if (!gatewayPayment?.order_id) {
      return res.status(200).json({
        success: true,
        message: "Webhook event received"
      });
    }

    const payment = await Payment.findOne({
      orderId: gatewayPayment.order_id
    });

    if (!payment) {
      return res.status(200).json({
        success: true,
        message: "No matching payment record"
      });
    }

    if (
      event === "payment.captured" ||
      event === "order.paid"
    ) {
      await completePayment(payment, gatewayPayment.id);

    } else if (event === "payment.failed") {
      if (payment.status !== "completed") {
        payment.status = "failed";
        await payment.save();
      }
    }

    return res.status(200).json({
      success: true,
      message: "Webhook processed"
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Webhook processing failed",
      error: error.message
    });
  }
};

// DOWNLOAD PAYMENT INVOICE
export const downloadInvoice = async (req, res) => {
  try {
    const { paymentId } = req.params;

    const ownerQuery =
      req.user.role === "therapist"
        ? { therapist: req.user.id }
        : req.user.role === "client"
          ? { client: req.user.id }
          : null;

    if (!ownerQuery) {
      return res.status(403).json({
        success: false,
        message: "Unauthorized user role"
      });
    }

    const payment = await Payment.findOne({
      _id: paymentId,
      status: "completed",
      ...ownerQuery
    })
      .populate("client", "name email")
      .populate("therapist", "name email")
      .populate("package", "name")
      .populate("subscriptionTier", "name");

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: "Completed payment not found"
      });
    }

    const doc = new PDFDocument();

    res.setHeader("Content-Type", "application/pdf");

    res.setHeader(
      "Content-Disposition",
      `attachment; filename=invoice-${payment._id}.pdf`
    );

    doc.pipe(res);

    doc.fontSize(22).text("UNFAZED", {
      align: "center"
    });

    doc.moveDown();

    doc.fontSize(16).text("PAYMENT INVOICE", {
      align: "center"
    });

    doc.moveDown(2);
    doc.fontSize(12);

    doc.text(`Invoice ID: ${payment._id}`);
    doc.text(`Payment ID: ${payment.paymentId || "N/A"}`);
    doc.text(`Client: ${payment.client?.name || "N/A"}`);
    doc.text(`Client Email: ${payment.client?.email || "N/A"}`);
    doc.text(`Therapist: ${payment.therapist?.name || "N/A"}`);

    doc.text(
      `Package: ${payment.package?.name || "N/A"}`
    );

    doc.text(
      `Subscription: ${payment.subscriptionTier?.name || "N/A"}`
    );

    doc.moveDown();

    doc.text(
      `Amount: INR ${(payment.amount / 100).toFixed(2)}`
    );

    doc.text(`Status: ${payment.status}`);
    doc.text(`Date: ${payment.createdAt || new Date()}`);

    doc.moveDown(2);

    doc.text("Thank you for choosing UNFAZED!", {
      align: "center"
    });

    doc.end();

  } catch (error) {
    console.error("Invoice Error:", error);

    if (!res.headersSent) {
      return res.status(500).json({
        success: false,
        message: "Invoice download failed",
        error: error.message
      });
    }
  }
};