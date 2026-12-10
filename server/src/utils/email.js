const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.GMAIL_USER,
    pass: process.env.GMAIL_APP_PASSWORD,
  },
});

/**
 * Send a verification code email.
 */
const sendVerificationCodeEmail = async ({ to, code }) => {
  const mailOptions = {
    from: `"Heimdall" <${process.env.GMAIL_USER}>`,
    to,
    subject: "Your Heimdall verification code",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; background: #0b0c0e; color: #e5e7eb; border-radius: 8px;">
        <h2 style="margin: 0 0 16px; color: #ffffff;">Verify your email</h2>
        <p style="margin: 0 0 16px;">Use the code below to complete your Heimdall sign-up:</p>
        <div style="text-align: center; font-size: 28px; font-weight: bold; letter-spacing: 6px; color: #ffffff; background: #1f2937; padding: 16px; border-radius: 6px; margin: 16px 0;">${code}</div>
        <p style="margin: 0; color: #9ca3af; font-size: 13px;">This code expires in 10 minutes. If you didn't request it, you can ignore this email.</p>
      </div>
    `,
  };

  await transporter.sendMail(mailOptions);
};

module.exports = { sendVerificationCodeEmail };
