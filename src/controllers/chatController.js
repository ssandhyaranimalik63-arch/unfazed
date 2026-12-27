import { canAccess } from "../services/entitlementServices.js";
import Chat from "../models/chat.js";
import Session from "../models/session.js";

// SEND MESSAGE
export const sendMessage = async (req, res) => {
  try {
    if (req.user.role === "therapist") {
  const hasAccess = await canAccess(req.user.id, "chat");

  if (!hasAccess) {
    return res.status(403).json({
      success: false,
      message: "Chat is not available in your current subscription. Please upgrade your plan."
    });
  }
}
    const { receiverId, message } = req.body;

    if (!receiverId || !message || !message.trim()) {
      return res.status(400).json({
        success: false,
        message: "Receiver and message are required"
      });
    }

    const senderModel =
      req.user.role === "client" ? "Client" :
      req.user.role === "therapist" ? "Therapist" : null;

    if (!senderModel) {
      return res.status(403).json({
        success: false,
        message: "Access denied"
      });
    }

    const receiverModel =
      senderModel === "Client" ? "Therapist" : "Client";

    const session = await Session.findOne({
      $or: [
        {
          client: req.user.id,
          therapist: receiverId
        },
        {
          therapist: req.user.id,
          client: receiverId
        }
      ]
    });

    if (!session) {
      return res.status(403).json({
        success: false,
        message: "No session relationship found"
      });
    }

    const chat = await Chat.create({
      sender: req.user.id,
      senderModel,
      receiver: receiverId,
      receiverModel,
      message: message.trim()
    });

    return res.status(201).json({
      success: true,
      message: "Message sent successfully",
      chat
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to send message",
      error: error.message
    });
  }
};

// GET CONVERSATION
export const getConversation = async (req, res) => {
  try {
    if (req.user.role === "therapist") {
  const hasAccess = await canAccess(req.user.id, "chat");

  if (!hasAccess) {
    return res.status(403).json({
      success: false,
      message: "Chat is not available in your current subscription. Please upgrade your plan."
    });
  }
}
    const userModel =
      req.user.role === "client" ? "Client" :
      req.user.role === "therapist" ? "Therapist" : null;

    if (!userModel) {
      return res.status(403).json({
        success: false,
        message: "Access denied"
      });
    }

    const otherUserId = req.params.userId;

    const session = await Session.findOne({
      $or: [
        {
          client: req.user.id,
          therapist: otherUserId
        },
        {
          therapist: req.user.id,
          client: otherUserId
        }
      ]
    });

    if (!session) {
      return res.status(403).json({
        success: false,
        message: "No session relationship found"
      });
    }

    const otherModel =
      userModel === "Client" ? "Therapist" : "Client";

    const messages = await Chat.find({
      $or: [
        {
          sender: req.user.id,
          senderModel: userModel,
          receiver: otherUserId,
          receiverModel: otherModel
        },
        {
          sender: otherUserId,
          senderModel: otherModel,
          receiver: req.user.id,
          receiverModel: userModel
        }
      ]
    }).sort({ createdAt: 1 });

    return res.status(200).json({
      success: true,
      count: messages.length,
      messages
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to fetch conversation",
      error: error.message
    });
  }
};