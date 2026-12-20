import nodemailer from "nodemailer";

// Create Email Transporter
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: Number(process.env.EMAIL_PORT) || 587,
  secure: process.env.EMAIL_SECURE === "true",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

// Send Email Notification
export const sendEmailNotification = async (
  to,
  subject,
  message
) => {
  try {
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to,
      subject,
      text: message
    };

    const info = await transporter.sendMail(mailOptions);

    return {
      success: true,
      message: "Notification sent successfully",
      messageId: info.messageId
    };

  } catch (error) {
    throw new Error(
      "Notification sending failed: " + error.message
    );
  }
};

// Session Booking Notification
export const sendSessionNotification = async (
  email,
  sessionDate
) => {
  return sendEmailNotification(
    email,
    "Session Booking Confirmation",
    `Your therapy session has been scheduled for ${sessionDate}.`
  );
};

// Payment Notification
export const sendPaymentNotification = async (
  email,
  amount
) => {
  return sendEmailNotification(
    email,
    "Payment Confirmation",
    `Your payment of Rs. ${amount} was received.`
  );
};