import TimeSlot from "../models/TimeSlot.model.js";

/**
 * Create 30-min slots for a given day
 */
export const createSlotsForDay = async (date, startHour, endHour) => {
  const selectedDate = new Date(date);
  const today = new Date();

  // ⛔ Prevent past date slot creation
  today.setHours(0, 0, 0, 0);
  selectedDate.setHours(0, 0, 0, 0);

  if (selectedDate < today) {
    throw new Error("Cannot create slots for past dates");
  }

  const slots = [];

  let start = new Date(selectedDate);
  start.setHours(startHour, 0, 0, 0);

  let end = new Date(selectedDate);
  end.setHours(endHour, 0, 0, 0);

  while (start < end) {
    const slotEnd = new Date(start.getTime() + 30 * 60000);

    slots.push({
      startTime: new Date(start),
      endTime: slotEnd,
    });

    start = slotEnd;
  }

  return await TimeSlot.insertMany(slots);
};

/**
 * Get available slots (optionally date-wise)
 */
export const getAvailableSlots = async (date) => {
  const filter = { isBooked: false };

  if (date) {
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    filter.startTime = {
      $gte: startOfDay,
      $lte: endOfDay,
    };
  }

  return await TimeSlot.find(filter).sort({ startTime: 1 });
};

/**
 * Delete all slots of a particular date
 */
export const deleteSlotsByDate = async (date) => {
  const startOfDay = new Date(date);
  startOfDay.setHours(0, 0, 0, 0);

  const endOfDay = new Date(date);
  endOfDay.setHours(23, 59, 59, 999);

  return await TimeSlot.deleteMany({
    startTime: { $gte: startOfDay, $lte: endOfDay },
  });
};

/**
 * Delete a single slot by ID
 */
export const deleteSlotById = async (slotId) => {
  return await TimeSlot.findByIdAndDelete(slotId);
};
