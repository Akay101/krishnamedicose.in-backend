import { Router } from "express";
import {
  createSlots,
  deleteSlot,
  deleteSlotsForDate,
  getSlots,
} from "../controllers/slot.controller.js";

const router = Router();

router.post("/create", createSlots); // admin/system
router.get("/available", getSlots); // public

// Delete all slots of a date
router.delete("/by-date/:date", deleteSlotsForDate);

// Delete a slot by ID
router.delete("/:slotId", deleteSlot);

export default router;
