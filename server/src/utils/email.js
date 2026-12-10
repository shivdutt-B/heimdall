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
      <div style="font-family: Arial, sans-serif; max-width: 360px; margin: 32px auto; text-align: center; color: #111;">
        <p style="font-size: 32px; font-weight: 700; letter-spacing: 8px; margin: 0 0 12px;">${code}</p>
        <p style="color: #999; font-size: 13px; margin: 0;">Your Heimdall verification code · expires in 10 minutes</p>
      </div>
    `,
  };

  await transporter.sendMail(mailOptions);
};

module.exports = { sendVerificationCodeEmail };
