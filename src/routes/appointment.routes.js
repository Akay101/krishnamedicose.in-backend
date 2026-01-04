import { Router } from "express";
import {
  addMeetingLink,
  confirmUpiPayment,
  createAppointment,
  getAllAppointments,
  retryPayment,
} from "../controllers/appointment.controller.js";

const router = Router();

router.post("/book", createAppointment);
router.post("/:id/retry-payment", retryPayment);
router.get("/", getAllAppointments);
router.post("/:id/confirm-upi", confirmUpiPayment);
router.patch("/:id/meeting-link", addMeetingLink);

export default router;
