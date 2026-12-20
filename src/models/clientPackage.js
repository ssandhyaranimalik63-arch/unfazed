import mongoose from "mongoose";

const clientPackageSchema = new mongoose.Schema(
  {
    client: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Client",
      required: true
    },
    package: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Package",
      required: true
    },
    payment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Payment",
      required: true,
      unique: true
    },
    sessionsPurchased: {
      type: Number,
      required: true,
      min: 1
    },
    sessionsRemaining: {
      type: Number,
      required: true,
      min: 0
    },
    purchaseDate: {
      type: Date,
      default: Date.now
    },
    expiryDate: {
      type: Date,
      required: true
    },
    status: {
      type: String,
      enum: ["active", "expired", "completed"],
      default: "active"
    }
  },
  { timestamps: true }
);

const ClientPackage = mongoose.model(
  "ClientPackage",
  clientPackageSchema
);

export default ClientPackage;