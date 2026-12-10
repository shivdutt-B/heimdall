const RESEND_API_KEY = process.env.RESEND_API_KEY;
const RESEND_FROM = process.env.RESEND_FROM_EMAIL || "Heimdall <onboarding@resend.dev>";

/**
 * Send a verification code email via Resend.
 */
const sendVerificationCodeEmail = async ({ to, code }) => {
  if (!RESEND_API_KEY) {
    throw new Error("RESEND_API_KEY environment variable is not set");
  }

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: RESEND_FROM,
      to: [to],
      subject: "Your Heimdall verification code",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 360px; margin: 32px auto; text-align: center; color: #111;">
          <p style="font-size: 32px; font-weight: 700; letter-spacing: 8px; margin: 0 0 12px;">${code}</p>
          <p style="color: #999; font-size: 13px; margin: 0;">Your Heimdall verification code · expires in 10 minutes</p>
        </div>
      `,
    }),
  });

  if (!response.ok) {
    const detail = await response.text();
    throw new Error(`Failed to send email (${response.status}): ${detail}`);
  }
};

module.exports = { sendVerificationCodeEmail };
