import axios from "axios";

const BREVO_API_URL = "https://api.brevo.com/v3/smtp/email";

export const sendConfirmationEmail = async (appointment) => {
  const meetHtml = appointment.meetingLink
    ? `<p><strong>Meeting Link:</strong></p>
       <a href="${appointment.meetingLink}">${appointment.meetingLink}</a>`
    : `<p><em>Meeting link will be shared shortly.</em></p>`;

  await axios.post(
    "https://api.brevo.com/v3/smtp/email",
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
        ${meetHtml}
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

export const sendConfirmationEmailToAdmin = async (appointment) => {
  const meetHtml = appointment.meetingLink
    ? `<p><strong>Meeting Link:</strong></p>
       <a href="${appointment.meetingLink}">${appointment.meetingLink}</a>`
    : `<p><em>Meeting link will be shared shortly.</em></p>`;

  await axios.post(
    "https://api.brevo.com/v3/smtp/email",
    {
      sender: {
        name: process.env.MAIL_FROM_NAME,
        email: process.env.MAIL_FROM,
      },
      to: [
        {
          email: "amanyadavu65@gmail.com",
          name: "Krishna Medicose",
        },
      ],
      subject: "Consultation request Received",
      htmlContent: `
        <h3>Hello, team krishna</h3>
        <p>You have a consultation request done by, ${appointment.name}</p>
        <p>Please verify the payment and send the link to ${appointment.name} ASAP</p>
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
