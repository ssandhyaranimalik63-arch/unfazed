import express from "express";
import auth from "../middleware/authMiddleware.js";

import {
  getAllClients,
  getClientById,
  updateClient
} from "../controllers/clientController.js";

const router = express.Router();

// Authentication required
router.get("/", auth, (req, res) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({
      message: "Admin access required"
    });
  }

  return getAllClients(req, res);
});

router.get("/:id", auth, (req, res) => {
  if (
    req.user.role !== "admin" &&
    req.user.id !== req.params.id
  ) {
    return res.status(403).json({
      message: "Access denied"
    });
  }

  return getClientById(req, res);
});

router.put("/:id", auth, (req, res) => {
  if (req.user.id !== req.params.id) {
    return res.status(403).json({
      message: "You can only update your own profile"
    });
  }

  return updateClient(req, res);
});

export default router;