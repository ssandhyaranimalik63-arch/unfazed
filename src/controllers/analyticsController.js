import mongoose from "mongoose";
import Session from "../models/session.js";
import Payment from "../models/payment.js";
import { canAccess } from "../services/entitlementServices.js";

// Get Therapist Dashboard Analytics
export const getDashboardAnalytics = async (req, res) => {
  try {
    if (req.user.role !== "therapist") {
      return res.status(403).json({
        success: false,
        message: "Therapist access required"
      });
    }

    const therapistId = req.user.id;

    // Check subscription entitlement
    const hasAccess = await canAccess(therapistId, "analytics");

    if (!hasAccess) {
      return res.status(403).json({
        success: false,
        message: "Analytics is not available in your current subscription. Please upgrade your plan."
      });
    }

    const therapistObjectId = new mongoose.Types.ObjectId(therapistId);

    // 1. Revenue Trend - Last 6 Months
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setDate(1);
    sixMonthsAgo.setHours(0, 0, 0, 0);
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);

    const revenueTrend = await Payment.aggregate([
      {
        $match: {
          therapist: therapistObjectId,
          status: "completed",
          createdAt: { $gte: sixMonthsAgo }
        }
      },
      {
        $group: {
          _id: {
            $dateToString: {
              format: "%Y-%m",
              date: "$createdAt",
              timezone: "Asia/Kolkata"
            }
          },
          revenue: { $sum: "$net_amount" }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    // 2. Active Clients - Last 30 Days
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const activeClients = await Session.distinct("client", {
      therapist: therapistId,
      date: { $gte: thirtyDaysAgo },
      status: { $in: ["scheduled", "completed"] }
    });

    // 3. No-Show Rate
    const sessionStats = await Session.aggregate([
      {
        $match: {
          therapist: therapistObjectId,
          status: { $in: ["completed", "no-show"] }
        }
      },
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 }
        }
      }
    ]);

    const completedSessions =
      sessionStats.find(item => item._id === "completed")?.count || 0;

    const noShowSessions =
      sessionStats.find(item => item._id === "no-show")?.count || 0;

    const totalSessions = completedSessions + noShowSessions;

    const noShowRate = totalSessions > 0
      ? Number(((noShowSessions / totalSessions) * 100).toFixed(2))
      : 0;

    return res.status(200).json({
      success: true,
      analytics: {
        revenueTrend,
        activeClients: activeClients.length,
        completedSessions,
        noShowSessions,
        noShowRate
      }
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to fetch analytics",
      error: error.message
    });
  }
};