import Notification from "../models/Notification.js";
import Availability from "../models/Availability.js";
import Session from "../models/session.js";
import { canAccess } from "../services/entitlementServices.js";

// 1. Create Availability
export const createAvailability = async (req, res) => {
  try {
    if (req.user.role !== "therapist") {
      return res.status(403).json({
        success: false,
        message: "Only therapists can create availability"
      });
    }

    const { therapist, day, startTime, endTime } = req.body;

    if (!therapist || !day || !startTime || !endTime) {
      return res.status(400).json({
        message: "All availability fields are required"
      });
    }

    if (therapist !== req.user.id) {
      return res.status(403).json({
        message: "Access denied"
      });
    }

    const availability = await Availability.create({
      therapist,
      day,
      startTime,
      endTime,
      isAvailable: true
    });

    res.status(201).json({
      message: "Availability created successfully",
      availability
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 2. Get All Availability
export const getAllAvailability = async (req, res) => {
  try {
    const availability = await Availability.find();

    res.status(200).json({ availability });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 3. Schedule Session
export const scheduleSession = async (req, res) => {
  try {
    const { therapist, client, date, duration = 60 } = req.body;

    if (!therapist || !client || !date) {
      return res.status(400).json({
        message: "Therapist, client and date are required"
      });
    }

    // Check therapist subscription for online booking
    const hasAccess = await canAccess(therapist, "onlineBooking");

    if (!hasAccess) {
      return res.status(403).json({
        success: false,
        message: "Online booking is not available in the therapist's current subscription. Please upgrade the plan."
      });
    }

    const sessionDate = new Date(date);

    if (isNaN(sessionDate.getTime()) || duration <= 0) {
      return res.status(400).json({
        message: "Invalid session date or duration"
      });
    }

    // Get weekday and time in India timezone
    const weekday = new Intl.DateTimeFormat("en-US", {
      weekday: "long",
      timeZone: "Asia/Kolkata"
    }).format(sessionDate);

    const timeParts = new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
      timeZone: "Asia/Kolkata"
    }).format(sessionDate).split(":");

    const startMinutes =
      Number(timeParts[0]) * 60 + Number(timeParts[1]);

    const endMinutes = startMinutes + Number(duration);

    if (endMinutes > 1440) {
      return res.status(400).json({
        message: "Session cannot cross midnight"
      });
    }

    const toMinutes = (time) => {
      const parts = time.split(":");
      return Number(parts[0]) * 60 + Number(parts[1]);
    };

    // Check therapist availability
    const availability = await Availability.find({
      therapist,
      day: { $regex: new RegExp(`^${weekday}$`, "i") },
      isAvailable: true
    });

    const available = availability.some((slot) => {
      const slotStart = toMinutes(slot.startTime);
      const slotEnd = toMinutes(slot.endTime);

      return (
        startMinutes >= slotStart &&
        endMinutes <= slotEnd
      );
    });

    if (!available) {
      return res.status(400).json({
        message: "Therapist is not available at this time"
      });
    }

    // Check for overlapping sessions
    const existingSessions = await Session.find({
      therapist,
      status: "scheduled",
      date: {
        $gte: new Date(sessionDate.getTime() - 24 * 60 * 60 * 1000),
        $lte: new Date(sessionDate.getTime() + 24 * 60 * 60 * 1000)
      }
    });

    const requestedEnd =
      sessionDate.getTime() + Number(duration) * 60 * 1000;

    const overlappingSession = existingSessions.some((item) => {
      const existingStart = new Date(item.date).getTime();
      const existingEnd =
        existingStart + Number(item.duration || 60) * 60 * 1000;

      return (
        existingStart < requestedEnd &&
        existingEnd > sessionDate.getTime()
      );
    });

    if (overlappingSession) {
      return res.status(409).json({
        message: "This time slot is already booked"
      });
    }

    // Create session
    const session = await Session.create({
      ...req.body,
      date: sessionDate,
      duration: Number(duration)
    });

    // Send booking notifications
    try {
      await Notification.create([
        {
          recipient: session.client,
          recipientModel: "Client",
          title: "Session Booked",
          message: "Your therapy session has been scheduled successfully.",
          type: "booking"
        },
        {
          recipient: session.therapist,
          recipientModel: "Therapist",
          title: "New Session Booking",
          message: "A new client session has been scheduled.",
          type: "booking"
        }
      ]);
    } catch (notificationError) {
      console.log("Notification error:", notificationError.message);
    }

    res.status(201).json({
      message: "Session scheduled successfully",
      session
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 4. Get All Sessions
export const getAllSessions = async (req, res) => {
  try {
    const sessions = await Session.find();

    res.status(200).json({ sessions });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 5. Cancel Session
export const cancelSession = async (req, res) => {
  try {
    const session = await Session.findByIdAndUpdate(
      req.params.id,
      { status: "cancelled" },
      { new: true }
    );

    if (!session) {
      return res.status(404).json({
        message: "Session not found"
      });
    }

    res.status(200).json({
      message: "Session cancelled successfully",
      session
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};