// src/controllers/stripe.webhook.controller.js
import Stripe from "stripe";
import Appointment from "../models/Appointment.model.js";
import { createGoogleMeet } from "../services/googleMeet.service.js";
import { sendConfirmationEmail } from "../services/mail.service.js";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

export const stripeWebhook = async (req, res) => {
  const sig = req.headers["stripe-signature"];
  let event;

  try {
    event = stripe.webhooks.constructEvent(
      req.body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET
    );
  } catch (err) {
    console.error("❌ Webhook signature verification failed:", err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  // ✅ Always acknowledge Stripe FIRST
  res.status(200).json({ received: true });

  // ❌ Ignore all events except checkout completion
  if (event.type !== "checkout.session.completed") return;

  try {
    const session = event.data.object;
    const appointmentId = session.metadata?.appointmentId;

    if (!appointmentId) {
      console.error("❌ appointmentId missing in metadata");
      return;
    }

    const appointment = await Appointment.findById(appointmentId).populate(
      "timeSlot"
    );

    if (!appointment) {
      console.error("❌ Appointment not found:", appointmentId);
      return;
    }

    // 🔒 Idempotency guard
    if (appointment.paymentStatus === "PAID") {
      console.log("ℹ️ Appointment already paid:", appointmentId);
      return;
    }

    // 🎥 Create Google Meet link
    const meetLink = await createGoogleMeet(appointment);

    // ✅ Update appointment
    appointment.paymentStatus = "PAID";
    appointment.meetingLink = meetLink;
    await appointment.save();

    // 📧 Send confirmation email
    await sendConfirmationEmail(appointment);

    console.log("✅ Appointment confirmed:", appointmentId);
  } catch (error) {
    console.error("❌ Error processing checkout.session.completed:", error);
  }
};
