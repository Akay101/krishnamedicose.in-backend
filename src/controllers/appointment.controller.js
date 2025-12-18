import { bookAppointment } from "../services/appointment.service.js";
import { createCheckoutSession } from "../services/stripe.service.js";

export const createAppointment = async (req, res, next) => {
  try {
    const appointment = await bookAppointment(req.body);

    const session = await createCheckoutSession(appointment);

    res.status(201).json({
      success: true,
      checkoutUrl: session.url,
    });
  } catch (err) {
    next(err);
  }
};
