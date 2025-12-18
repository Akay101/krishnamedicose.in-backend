// src/services/googleMeet.service.js
import { google } from "googleapis";

/**
 * OAuth client
 */
const oauth2Client = new google.auth.OAuth2(
  process.env.GOOGLE_CLIENT_ID,
  process.env.GOOGLE_CLIENT_SECRET,
  process.env.GOOGLE_REDIRECT_URI
);

oauth2Client.setCredentials({
  refresh_token: process.env.GOOGLE_REFRESH_TOKEN,
});

/**
 * Google Calendar client
 */
const calendar = google.calendar({
  version: "v3",
  auth: oauth2Client,
});

/**
 * Create Google Meet link using Calendar API
 */
export const createGoogleMeet = async (appointment) => {
  const slot = appointment.timeSlot;

  const event = {
    summary: "Krishna Business Consultation",
    description: appointment.description || "Business consultation call",
    start: {
      dateTime: slot.startTime.toISOString(),
      timeZone: "Asia/Kolkata",
    },
    end: {
      dateTime: slot.endTime.toISOString(),
      timeZone: "Asia/Kolkata",
    },
    conferenceData: {
      createRequest: {
        requestId: `meet-${appointment._id}`,
      },
    },
  };

  const response = await calendar.events.insert({
    calendarId: "primary",
    resource: event,
    conferenceDataVersion: 1,
  });

  return response.data.hangoutLink;
};
