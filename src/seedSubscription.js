import mongoose from "mongoose";
import dotenv from "dotenv";
import SubscriptionTierConfig from "./models/SubscriptionTierConfig,js";

dotenv.config();

const seedSubscriptions = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("MongoDB connected");

    const plans = [
      {
        name: "Starter",
        price: 499,
        duration: 30,
        features: ["onlineBooking", "clinicalNotes"],
        featureFlags: {
          onlineBooking: true,
          analytics: false,
          chat: false,
          clinicalNotes: true
        },
        limits: { maxClients: 10, maxSessions: 30 },
        isActive: true
      },
      {
        name: "Professional",
        price: 999,
        duration: 30,
        features: ["onlineBooking", "analytics", "chat", "clinicalNotes"],
        featureFlags: {
          onlineBooking: true,
          analytics: true,
          chat: true,
          clinicalNotes: true
        },
        limits: { maxClients: 50, maxSessions: 100 },
        isActive: true
      },
      {
        name: "Premium",
        price: 1999,
        duration: 30,
        features: ["onlineBooking", "analytics", "chat", "clinicalNotes"],
        featureFlags: {
          onlineBooking: true,
          analytics: true,
          chat: true,
          clinicalNotes: true
        },
        limits: { maxClients: 200, maxSessions: 500 },
        isActive: true
      }
    ];

    for (const plan of plans) {
      await SubscriptionTierConfig.findOneAndUpdate(
        { name: plan.name },
        { $set: plan },
        { upsert: true, new: true }
      );
    }

    console.log("3 subscription plans seeded successfully!");

  } catch (error) {
    console.error("Seed error:", error);
  } finally {
    await mongoose.disconnect();
  }
};

seedSubscriptions();