import Notification from "../models/Notification.js";

// CREATE NOTIFICATION
export const createNotification = async (req, res) => {
  try {
    const {
      recipientId,
      recipientModel,
      title,
      message,
      type
    } = req.body;

    if (
      !recipientId ||
      !recipientModel ||
      !title ||
      !message
    ) {
      return res.status(400).json({
        success: false,
        message: "All required fields must be provided"
      });
    }

    if (!["Client", "Therapist"].includes(recipientModel)) {
      return res.status(400).json({
        success: false,
        message: "Invalid recipient model"
      });
    }

    if (
      type &&
      !["booking", "payment", "reminder", "followup", "general"].includes(type)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid notification type"
      });
    }

    const notification = await Notification.create({
      recipient: recipientId,
      recipientModel,
      title,
      message,
      type: type || "general"
    });

    return res.status(201).json({
      success: true,
      message: "Notification created successfully",
      notification
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to create notification",
      error: error.message
    });
  }
};

// GET MY NOTIFICATIONS
export const getMyNotifications = async (req, res) => {
  try {
    const recipientModel =
      req.user.role === "client" ? "Client" :
      req.user.role === "therapist" ? "Therapist" : null;

    if (!recipientModel) {
      return res.status(403).json({
        success: false,
        message: "Access denied"
      });
    }

    const notifications = await Notification.find({
      recipient: req.user.id,
      recipientModel
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: notifications.length,
      notifications
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to fetch notifications",
      error: error.message
    });
  }
};

// MARK NOTIFICATION AS READ
export const markNotificationAsRead = async (req, res) => {
  try {
    const recipientModel =
      req.user.role === "client" ? "Client" :
      req.user.role === "therapist" ? "Therapist" : null;

    if (!recipientModel) {
      return res.status(403).json({
        success: false,
        message: "Access denied"
      });
    }

    const notification = await Notification.findOneAndUpdate(
      {
        _id: req.params.id,
        recipient: req.user.id,
        recipientModel
      },
      { isRead: true },
      { new: true }
    );

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: "Notification not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Notification marked as read",
      notification
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to update notification",
      error: error.message
    });
  }
};