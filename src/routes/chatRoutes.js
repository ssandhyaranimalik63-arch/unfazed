import express from "express";
import auth from "../middleware/authMiddleware.js";

import {
  sendMessage,
  getConversation
} from "../controllers/chatController.js";

const router = express.Router();

router.post("/send", auth, sendMessage);
router.get("/:userId", auth, getConversation);

export default router;