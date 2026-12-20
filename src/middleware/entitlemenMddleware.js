import ClientPackage from "../models/clientPackage.js";

// Check User Entitlement
const entitlementMiddleware = (requiredFeature) => {
  return async (req, res, next) => {
    try {
      const clientId = req.user?.id;

      if (!clientId) {
        return res.status(401).json({
          success: false,
          message: "Authentication required"
        });
      }

      const clientPackage = await ClientPackage.findOne({
        client: clientId,
        status: "active"
      });

      if (!clientPackage) {
        return res.status(403).json({
          success: false,
          message: "Active package required"
        });
      }

      if (
        requiredFeature &&
        !clientPackage.features?.includes(requiredFeature)
      ) {
        return res.status(403).json({
          success: false,
          message: "You do not have access to this feature"
        });
      }

      req.clientPackage = clientPackage;
      next();

    } catch (error) {
      return res.status(500).json({
        success: false,
        message: "Entitlement check failed",
        error: error.message
      });
    }
  };
};

export default entitlementMiddleware;