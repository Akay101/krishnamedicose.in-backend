import AppointmentModel from "../models/Appointment.model.js";
import { bookAppointment } from "../services/appointment.service.js";
import {
  sendConfirmationEmail,
  sendConfirmationEmailToAdmin,
} from "../services/mail.service.js";
import { createRazorpayOrder } from "../services/razorpay.service.js";

export const createAppointment = async (req, res, next) => {
  try {
    const appointment = await bookAppointment(req.body);

    const order = await createRazorpayOrder(appointment);

    //Once UPI payment is integrated, uncomment below code and remove manual UPI payment response

    // res.status(201).json({
    //   success: true,
    //   appointmentId: appointment._id,
    //   orderId: order.id,
    //   amount: order.amount,
    //   currency: order.currency,
    //   razorpayKeyId: process.env.RAZORPAY_KEY_ID,
    // });
    res.status(201).json({
      success: true,
      appointmentId: appointment._id,
      paymentMode: "UPI_MANUAL",
      upiId: process.env.UPI_ID,
      amount: appointment.amount,
      message: "Please pay ₹99 to the UPI ID and submit UTR to confirm booking",
    });
  } catch (err) {
    next(err);
  }
};

export const retryPayment = async (req, res, next) => {
  try {
    const appointment = await AppointmentModel.findById(req.params.id);

    if (!appointment) {
      return res.status(404).json({ message: "Appointment not found" });
    }

    if (appointment.paymentStatus === "PAID") {
      return res.status(400).json({ message: "Payment already completed" });
    }

    const order = await createRazorpayOrder(appointment);

    res.json({
      success: true,
      appointmentId: appointment._id,
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      razorpayKeyId: process.env.RAZORPAY_KEY_ID,
    });
  } catch (err) {
    next(err);
  }
};

export const getAllAppointments = async (req, res, next) => {
  try {
    const { paymentStatus, isMeetingLink } = req.query;

    const filter = {};

    // 🔹 Filter by payment status
    if (paymentStatus) {
      filter.paymentStatus = paymentStatus;
    }

    // 🔹 Filter by meeting link presence
    if (isMeetingLink === "true") {
      filter.meetingLink = { $exists: true, $ne: null };
    }

    if (isMeetingLink === "false") {
      filter.$or = [
        { meetingLink: { $exists: false } },
        { meetingLink: null },
        { meetingLink: "" },
      ];
    }

    const appointments = await AppointmentModel.find(filter)
      .populate("timeSlot")
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: appointments,
    });
  } catch (err) {
    next(err);
  }
};

export const confirmUpiPayment = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { utr } = req.body;

    if (!utr) {
      return res.status(400).json({
        success: false,
        message: "UTR is required",
      });
    }

    const appointment = await AppointmentModel.findById(id);

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found",
      });
    }

    if (appointment.paymentStatus === "PAID") {
      return res.json({
        success: true,
        message: "Payment already confirmed",
      });
    }

    // ✅ Mark as paid
    appointment.paymentStatus = "PAID";
    appointment.utr = utr; // optional field
    await appointment.save();

    // 📧 Send confirmation email
    await sendConfirmationEmail(appointment);
    await sendConfirmationEmailToAdmin(appointment);

    res.json({
      success: true,
      message: "Payment confirmed successfully",
    });
  } catch (err) {
    next(err);
  }
};

export const addMeetingLink = async (req, res, next) => {
  try {
    const { meetingLink, notifyUser } = req.body;
    const { id } = req.params;

    if (!meetingLink) {
      return res.status(400).json({
        success: false,
        message: "meetingLink is required",
      });
    }

    const appointment = await AppointmentModel.findById(id);

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found",
      });
    }

    if (appointment.paymentStatus !== "PAID") {
      return res.status(400).json({
        success: false,
        message: "Cannot add meeting link to unpaid appointment",
      });
    }

    appointment.meetingLink = meetingLink;
    await appointment.save();

    // 📧 Optional email notification
    if (notifyUser === true) {
      await sendConfirmationEmail(appointment);
    }

    res.json({
      success: true,
      message: "Meeting link updated successfully",
      data: appointment,
    });
  } catch (err) {
    next(err);
  }
};
