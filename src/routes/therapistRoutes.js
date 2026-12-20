import express from "express";

import {
  createTherapist,
  getAllTherapists,
  getTherapistById,
  updateTherapist,
  deleteTherapist
} from "../controllers/therapistController.js";

const router = express.Router();

router.post("/", createTherapist);
router.get("/", getAllTherapists);
router.get("/:id", getTherapistById);
router.put("/:id", updateTherapist);
router.delete("/:id", deleteTherapist);

export default router;