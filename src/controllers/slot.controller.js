import {
  createSlotsForDay,
  getAvailableSlots,
} from "../services/slot.service.js";

/**
 * Admin/system API
 */
export const createSlots = async (req, res, next) => {
  try {
    const { date } = req.body;

    // Morning: 10 AM – 1 PM
    await createSlotsForDay(date, 10, 13);

    // Evening: 5 PM – 9 PM
    await createSlotsForDay(date, 17, 21);

    res.status(201).json({ success: true, message: "Slots created" });
  } catch (err) {
    next(err);
  }
};

export const getSlots = async (req, res, next) => {
  try {
    const slots = await getAvailableSlots();
    res.status(200).json(slots);
  } catch (err) {
    next(err);
  }
};
