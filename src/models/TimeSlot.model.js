import mongoose from "mongoose";

const timeSlotSchema = new mongoose.Schema(
  {
    startTime: { type: Date, required: true }, // IST
    endTime: { type: Date, required: true }, // IST

    isBooked: { type: Boolean, default: false },

    bookedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Appointment",
      default: null,
    },
  },
  { timestamps: true }
);

export default mongoose.model("TimeSlot", timeSlotSchema);
