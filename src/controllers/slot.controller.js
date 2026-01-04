import {
  createSlotsForDay,
  getAvailableSlots,
  deleteSlotsByDate,
  deleteSlotById,
} from "../services/slot.service.js";

/**
 * Create slots (admin)
 */
export const createSlots = async (req, res, next) => {
  try {
    const { date } = req.body;

    if (!date) {
      return res.status(400).json({
        success: false,
        message: "Date is required",
      });
    }

    // Morning: 10 AM – 1 PM
    await createSlotsForDay(date, 10, 13);

    // Evening: 5 PM – 9 PM
    await createSlotsForDay(date, 17, 21);

    res.status(201).json({
      success: true,
      message: "Slots created successfully",
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Get available slots (date-wise optional)
 */
export const getSlots = async (req, res, next) => {
  try {
    const { date } = req.query;

    const slots = await getAvailableSlots(date);

    res.status(200).json({
      success: true,
      data: slots,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Delete all slots of a date (admin)
 */
export const deleteSlotsForDate = async (req, res, next) => {
  try {
    const { date } = req.params;

    await deleteSlotsByDate(date);

    res.json({
      success: true,
      message: "Slots deleted for given date",
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Delete a single slot by ID
 */
export const deleteSlot = async (req, res, next) => {
  try {
    const { slotId } = req.params;

    await deleteSlotById(slotId);

    res.json({
      success: true,
      message: "Slot deleted successfully",
    });
  } catch (err) {
    next(err);
  }
};
