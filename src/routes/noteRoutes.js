import express from "express";
import auth from "../middleware/authMiddleware.js";

import {
  createNote,
  getAllNotes,
  getNoteById,
  deleteNote
} from "../controllers/noteController.js";

const router = express.Router();

router.post("/", auth, createNote);
router.get("/", (req, res, next) => {
  console.log("AUTH ROUTE CHECK");
  next();
}, auth, getAllNotes);
router.get("/:id", auth, getNoteById);
router.delete("/:id", auth, deleteNote);

export default router;