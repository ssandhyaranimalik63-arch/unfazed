import Therapist from "../models/therapist.js";

// Get All Therapists
export const getAllTherapists = async (req, res) => {
  try {
    const therapists = await Therapist.find().select("-password");

    return res.status(200).json({
      success: true,
      count: therapists.length,
      therapists
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to fetch therapists",
      error: error.message
    });
  }
};

// Get Therapist By ID
export const getTherapistById = async (req, res) => {
  try {
    const therapist = await Therapist.findById(req.params.id)
      .select("-password");

    if (!therapist) {
      return res.status(404).json({
        success: false,
        message: "Therapist not found"
      });
    }

    return res.status(200).json({
      success: true,
      therapist
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to fetch therapist",
      error: error.message
    });
  }
};

// Update Therapist
export const updateTherapist = async (req, res) => {
  try {
    const { name, email, specialization, experience, isApproved } = req.body;

    const therapist = await Therapist.findByIdAndUpdate(
      req.params.id,
      { name, email, specialization, experience, isApproved },
      { new: true, runValidators: true }
    ).select("-password");

    if (!therapist) {
      return res.status(404).json({
        success: false,
        message: "Therapist not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Therapist updated successfully",
      therapist
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to update therapist",
      error: error.message
    });
  }
};

// Delete Therapist
export const deleteTherapist = async (req, res) => {
  try {
    const therapist = await Therapist.findByIdAndDelete(req.params.id);

    if (!therapist) {
      return res.status(404).json({
        success: false,
        message: "Therapist not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Therapist deleted successfully"
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to delete therapist",
      error: error.message
    });
  }
};
import bcrypt from "bcryptjs";

// Create Therapist
export const createTherapist = async (req, res) => {
  try {
    const { name, email, password, specialization, experience, bio } = req.body;

    const existingTherapist = await Therapist.findOne({ email });

    if (existingTherapist) {
      return res.status(400).json({
        success: false,
        message: "Therapist already exists"
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const therapist = await Therapist.create({
      name,
      email,
      password: hashedPassword,
      specialization,
      experience,
      bio
    });

    return res.status(201).json({
      success: true,
      message: "Therapist created successfully",
      therapist: {
        id: therapist._id,
        name: therapist.name,
        email: therapist.email
      }
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};