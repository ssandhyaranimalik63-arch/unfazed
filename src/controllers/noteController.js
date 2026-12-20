import SessionNote from "../models/sessionNote.js";
import Session from "../models/session.js";
import { canAccess } from "../services/entitlementServices.js";

// CREATE NOTE
export const createNote = async (req, res) => {
  try {
    if (req.user.role !== "therapist") {
      return res.status(403).json({
        success: false,
        message: "Only therapists can create notes"
      });
    }

    const hasAccess = await canAccess(req.user.id, "clinicalNotes");

    if (!hasAccess) {
      return res.status(403).json({
        success: false,
        message: "Clinical notes are not available in your current subscription. Please upgrade your plan."
      });
    }

    const { sessionId, notes, recommendations, type } = req.body;

    if (!sessionId) {
      return res.status(400).json({
        success: false,
        message: "Session ID is required"
      });
    }

    if (type && !["private", "shared"].includes(type)) {
      return res.status(400).json({
        success: false,
        message: "Invalid note type"
      });
    }

    const session = await Session.findById(sessionId);

    if (!session) {
      return res.status(404).json({
        success: false,
        message: "Session not found"
      });
    }

    if (session.therapist.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "Access denied"
      });
    }

    const note = await SessionNote.create({
      session: session._id,
      client: session.client,
      therapist: session.therapist,
      notes,
      recommendations,
      type: type || "private"
    });

    return res.status(201).json({
      success: true,
      message: "Note created successfully",
      note
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to create note",
      error: error.message
    });
  }
};

// GET ALL NOTES
export const getAllNotes = async (req, res) => {
  try {
    if (!req.user || !req.user.id) {
      return res.status(401).json({
        success: false,
        message: "User authentication required"
      });
    }

    let filter;

    if (req.user.role === "therapist") {
      const hasAccess = await canAccess(req.user.id, "clinicalNotes");

      if (!hasAccess) {
        return res.status(403).json({
          success: false,
          message: "Clinical notes are not available in your current subscription. Please upgrade your plan."
        });
      }

      filter = { therapist: req.user.id };

    } else if (req.user.role === "client") {
      filter = {
        client: req.user.id,
        type: "shared"
      };

    } else {
      return res.status(403).json({
        success: false,
        message: "Access denied"
      });
    }

    const notes = await SessionNote.find(filter);

    return res.status(200).json({
      success: true,
      count: notes.length,
      notes
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to fetch notes",
      error: error.message
    });
  }
};

// GET NOTE BY ID
export const getNoteById = async (req, res) => {
  try {
    if (!req.user || !req.user.id) {
      return res.status(401).json({
        success: false,
        message: "User authentication required"
      });
    }

    let filter;

    if (req.user.role === "therapist") {
      const hasAccess = await canAccess(req.user.id, "clinicalNotes");

      if (!hasAccess) {
        return res.status(403).json({
          success: false,
          message: "Clinical notes are not available in your current subscription. Please upgrade your plan."
        });
      }

      filter = {
        _id: req.params.id,
        therapist: req.user.id
      };

    } else if (req.user.role === "client") {
      filter = {
        _id: req.params.id,
        client: req.user.id,
        type: "shared"
      };

    } else {
      return res.status(403).json({
        success: false,
        message: "Access denied"
      });
    }

    const note = await SessionNote.findOne(filter);

    if (!note) {
      return res.status(404).json({
        success: false,
        message: "Note not found"
      });
    }

    return res.status(200).json({
      success: true,
      note
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to fetch note",
      error: error.message
    });
  }
};

// DELETE NOTE
export const deleteNote = async (req, res) => {
  try {
    if (req.user.role !== "therapist") {
      return res.status(403).json({
        success: false,
        message: "Only therapists can delete notes"
      });
    }

    const note = await SessionNote.findOneAndDelete({
      _id: req.params.id,
      therapist: req.user.id
    });

    if (!note) {
      return res.status(404).json({
        success: false,
        message: "Note not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Note deleted successfully"
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to delete note",
      error: error.message
    });
  }
};