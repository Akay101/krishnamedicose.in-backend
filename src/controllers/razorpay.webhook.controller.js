import crypto from "crypto";
import Razorpay from "razorpay";
import Appointment from "../models/Appointment.model.js";
import { createGoogleMeet } from "../services/googleMeet.service.js";
import { sendConfirmationEmail } from "../services/mail.service.js";

export const razorpayWebhook = async (req, res) => {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;

  try {
    // 1️⃣ Verify signature
    const signature = req.headers["x-razorpay-signature"];
    const expected = crypto
      .createHmac("sha256", secret)
      .update(req.body)
      .digest("hex");

    if (signature !== expected) {
      return res.status(400).json({ message: "Invalid signature" });
    }

    // ACK immediately
    res.status(200).json({ ok: true });

    const payload = JSON.parse(req.body.toString());
    if (payload.event !== "payment.captured") return;

    const orderId = payload.payload?.payment?.entity?.order_id;
    if (!orderId) return;

    const razorpay = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET,
    });

    const order = await razorpay.orders.fetch(orderId);
    const appointmentId = order.notes?.appointmentId;
    if (!appointmentId) return;

    const appointment = await Appointment.findById(appointmentId).populate(
      "timeSlot"
    );

    if (!appointment) return;
    if (appointment.paymentStatus === "PAID") return;

    // ✅ MARK PAID FIRST (never lose money)
    appointment.paymentStatus = "PAID";
    await appointment.save();

    // -------------------------------------------------
    // 🔑 SLOT → DATETIME CONVERSION (THE REAL FIX)
    // -------------------------------------------------
    const slot = appointment.timeSlot;

    const startTime = new Date(`${slot.date}T${slot.start}:00+05:30`);
    const endTime = new Date(`${slot.date}T${slot.end}:00+05:30`);

    appointment.timeSlot.startTime = startTime;
    appointment.timeSlot.endTime = endTime;

    // 🎥 CREATE MEET
    try {
      const meetLink = await createGoogleMeet(appointment);
      appointment.meetingLink = meetLink;
      await appointment.save();
      console.log("✅ Google Meet created:", meetLink);
    } catch (err) {
      console.error("❌ Google Meet FAILED:", err.message);
    }

    // 📧 SEND EMAIL
    await sendConfirmationEmail(appointment);

    console.log("✅ Appointment confirmed with Meet:", appointment._id);
  } catch (err) {
    console.error("❌ Razorpay webhook failed:", err);
  }
};
