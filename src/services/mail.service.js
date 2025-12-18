import axios from "axios";

const BREVO_API_URL = "https://api.brevo.com/v3/smtp/email";

export const sendConfirmationEmail = async (appointment) => {
  await axios.post(
    BREVO_API_URL,
    {
      sender: {
        name: process.env.MAIL_FROM_NAME,
        email: process.env.MAIL_FROM,
      },
      to: [
        {
          email: appointment.email,
          name: appointment.name,
        },
      ],
      subject: "Your Consultation is Confirmed 🎉",
      htmlContent: `
        <h3>Hello ${appointment.name}</h3>
        <p>Your consultation is confirmed.</p>
        <p><strong>Meeting Link:</strong></p>
        <a href="${appointment.meetingLink}">${appointment.meetingLink}</a>
        <p>Thank you!</p>
      `,
    },
    {
      headers: {
        "api-key": process.env.BREVO_API_KEY,
        "Content-Type": "application/json",
      },
    }
  );
};
