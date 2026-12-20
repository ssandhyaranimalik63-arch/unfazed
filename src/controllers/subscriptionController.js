import SubscriptionTierConfig from "../models/SubscriptionTierConfig,js";
import Therapist from "../models/therapist.js";

// 1. Get all active subscription plans
export const getSubscriptionTiers = async (req, res) => {
try {
const tiers = await SubscriptionTierConfig.find({
isActive: true
});

res.status(200).json({
  success: true,
  count: tiers.length,
  tiers
});

} catch (error) {
res.status(500).json({
success: false,
message: error.message
});
}
};

// 2. Get therapist current subscription
export const getMySubscription = async (req, res) => {
try {
if (req.user.role !== "therapist") {
return res.status(403).json({
success: false,
message: "Therapist access required"
});
}

const therapist = await Therapist.findById(req.user.id)
  .populate("subscriptionTier");

if (!therapist) {
  return res.status(404).json({
    success: false,
    message: "Therapist not found"
  });
}

res.status(200).json({
  success: true,
  subscription: {
    tier: therapist.subscriptionTier,
    status: therapist.subscriptionStatus,
    expiry: therapist.subscriptionExpiry
  }
});

} catch (error) {
res.status(500).json({
success: false,
message: error.message
});
}
};