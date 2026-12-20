import mongoose from "mongoose";

const packageSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },

    description: {
      type: String,
      default: ""
    },

    sessionsIncluded: {
      type: Number,
      enum: [3, 6, 12],
      required: true
    },

    pricePerSession: {
      type: Number,
      required: true,
      min: 0
    },

    price: {
      type: Number,
      required: true,
      min: 0
    },

    duration: {
      type: Number,
      required: true,
      min: 1
    },

    features: {
      type: [String],
      default: []
    },

    isActive: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true
  }
);

const Package = mongoose.model("Package", packageSchema);

export default Package;