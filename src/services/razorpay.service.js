import Razorpay from "razorpay";

/**
 * Create Razorpay Order
 */
export const createRazorpayOrder = async (appointment) => {
  if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
    throw new Error("Razorpay keys missing from environment");
  }

  // ✅ Create client AT RUNTIME (not import time)
  const razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
  });

  const order = await razorpay.orders.create({
    amount: appointment.amount * 100, // ₹ → paise
    currency: "INR",
    receipt: appointment._id.toString(),
    notes: {
      appointmentId: appointment._id.toString(),
    },
  });

  return order;
};
