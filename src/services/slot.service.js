import TimeSlot from "../models/TimeSlot.model.js";

/**
 * Create 30-min slots for a given day
 */
export const createSlotsForDay = async (date, startHour, endHour) => {
  const slots = [];

  let start = new Date(date);
  start.setHours(startHour, 0, 0, 0);

  let end = new Date(date);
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

export const getAvailableSlots = async () => {
  return await TimeSlot.find({ isBooked: false }).sort({ startTime: 1 });
};
