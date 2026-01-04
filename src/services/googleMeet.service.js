import { google } from "googleapis";

const oauth2Client = new google.auth.OAuth2(
  process.env.GOOGLE_CLIENT_ID,
  process.env.GOOGLE_CLIENT_SECRET,
  process.env.GOOGLE_REDIRECT_URI
);

const calendar = google.calendar({
  version: "v3",
  auth: oauth2Client,
});

export const createGoogleMeet = async (appointment) => {
  oauth2Client.setCredentials({
    refresh_token: process.env.GOOGLE_REFRESH_TOKEN,
  });

  if (!appointment?.timeSlot?.startTime || !appointment?.timeSlot?.endTime) {
    throw new Error("Invalid slot timing");
  }

  const event = {
    summary: "Krishna Business Consultation",
    description: appointment.description || "Business consultation call",
    start: {
      dateTime: appointment.timeSlot.startTime.toISOString(),
      timeZone: "Asia/Kolkata",
    },
    end: {
      dateTime: appointment.timeSlot.endTime.toISOString(),
      timeZone: "Asia/Kolkata",
    },
    conferenceData: {
      createRequest: {
        requestId: `meet-${appointment._id}-${Date.now()}`,
        conferenceSolutionKey: {
          type: "hangoutsMeet",
        },
      },
    },
  };

  const response = await calendar.events.insert({
    calendarId: "primary",
    resource: event,
    conferenceDataVersion: 1,
    sendUpdates: "all",
  });

  return response.data.hangoutLink;
};
