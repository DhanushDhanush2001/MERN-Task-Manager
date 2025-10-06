const { Resend } = require("resend");
const dotenv = require("dotenv");
const path = require("path");

dotenv.config({ path: path.join(__dirname, "../config/.env") });

if (!process.env.RESEND_API) {
  console.log("❌ Provide RESEND_API inside the .env file");
}

const resend = new Resend(process.env.RESEND_API);

const sendEmail = async ({ sendTo, subject, html }) => {
  try {
    const { data, error } = await resend.emails.send({
      from: "Binkeyit <onboarding@resend.dev>", // ✅ fixed
      to: sendTo,
      subject,
      html,
    });

    if (error) {
      console.error("❌ Email sending failed:", error);
      return null;
    }

    console.log("✅ Email sent successfully:", data);
    return data;
  } catch (err) {
    console.error("❌ Exception while sending email:", err);
    return null;
  }
};

module.exports = { sendEmail };
