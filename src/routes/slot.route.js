import { Router } from "express";
import { createSlots, getSlots } from "../controllers/slot.controller.js";

const router = Router();

router.post("/create", createSlots); // admin/system
router.get("/available", getSlots); // public

export default router;
