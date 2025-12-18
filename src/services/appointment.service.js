import Appointment from "../models/Appointment.model.js";
import TimeSlot from "../models/TimeSlot.model.js";
import crypto from "crypto";

export const bookAppointment = async (payload) => {
  const slot = await TimeSlot.findOne({
    _id: payload.timeSlot,
    isBooked: false,
  });

  if (!slot) {
    throw new Error("Selected slot is no longer available");
  }

  const bookingToken = crypto.randomUUID();

  const appointment = await Appointment.create({
    ...payload,
    bookingToken,
  });

  slot.isBooked = true;
  slot.bookedBy = appointment._id;
  await slot.save();

  return appointment;
};
