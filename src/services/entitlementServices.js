import ClientPackage from "../models/clientPackage.js";
import Therapist from "../models/therapist.js";

// 1. Check Client Package Entitlement
const checkClientEntitlement = async (clientId, featureName) => {
  try {
    const activePackage = await ClientPackage.findOne({
      client: clientId,
      status: "active",
      expiryDate: { $gt: new Date() }
    }).populate("package");

    if (!activePackage) {
      return false;
    }

    const features = activePackage.package?.features || [];

    return features.includes(featureName);

  } catch (error) {
    console.error("Client entitlement error:", error.message);
    return false;
  }
};

// 2. Check Therapist Subscription Entitlement
export const canAccess = async (therapistId, featureKey) => {
  try {
    const therapist = await Therapist.findById(therapistId)
      .populate("subscriptionTier");

    if (!therapist) {
      return false;
    }

    if (therapist.subscriptionStatus !== "active") {
      return false;
    }

    if (
      !therapist.subscriptionExpiry ||
      therapist.subscriptionExpiry <= new Date()
    ) {
      return false;
    }

    const tier = therapist.subscriptionTier;

    if (!tier || !tier.isActive) {
      return false;
    }

    const flagValue = tier.featureFlags?.get
      ? tier.featureFlags.get(featureKey)
      : tier.featureFlags?.[featureKey];

    if (flagValue === true) {
      return true;
    }

    const features = tier.features || [];

    return features.includes(featureKey);

  } catch (error) {
    console.error("Therapist entitlement error:", error.message);
    return false;
  }
};

// 3. Export Client Entitlement
export default checkClientEntitlement;