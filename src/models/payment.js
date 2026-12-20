import mongoose from "mongoose";

const paymentSchema = new mongoose.Schema(
  {
    client: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Client",
      default: null
    },

    therapist: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Therapist",
      required: true
    },

    session: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Session",
      default: null
    },

    package: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Package",
      default: null
    },

    subscriptionTier: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "SubscriptionTierConfig",
      default: null
    },

    amount: {
      type: Number,
      required: true,
      min: 0
    },

    gateway_transaction_id: {
      type: String,
      default: ""
    },

    platform_fee: {
      type: Number,
      default: 0,
      min: 0
    },

    net_amount: {
      type: Number,
      required: true,
      min: 0
    },

    paymentId: {
      type: String,
      default: ""
    },

    orderId: {
      type: String,
      default: ""
    },

    status: {
      type: String,
      enum: ["pending", "completed", "failed"],
      default: "pending"
    }
  },
  { timestamps: true }
);

const Payment = mongoose.model("Payment", paymentSchema);

export default Payment;