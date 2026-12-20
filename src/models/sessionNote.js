import mongoose from "mongoose";

const sessionNoteSchema = new mongoose.Schema(
  {
    session: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Session",
      required: true,
    },
    therapist: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Therapist",
      required: true,
    },
    client: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Client",
      required: true,
    },
    notes: {
      type: String,
      default: "",
    },
    recommendations: {
      type: String,
      default: "",
    },
    type: {
      type: String,
      enum: ["private", "shared"],
      default: "private",
    },
  },
  { timestamps: true }
);

const SessionNote = mongoose.model("SessionNote", sessionNoteSchema);

export default SessionNote;