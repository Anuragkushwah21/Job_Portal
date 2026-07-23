const nodemailer = require("nodemailer");
const ApiError = require("./ApiError");

/**
 * Pehle SMTP credentials (Gmail app-password) seedha userController me
 * hardcoded the. Ab sab env se aata hai — .env.example dekho.
 */
let cachedTransporter;

/**
 * SMTP set hai ya nahi. Callers ise user lookup se *pehle* check karte hain,
 * warna "email service not configured" (503) sirf registered email par aata
 * aur unregistered par generic 200 — yaani response ka farq hi bata deta ki
 * kaunsi email registered hai.
 */
const isMailConfigured = () =>
  Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);

const getTransporter = () => {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env;

  if (!isMailConfigured()) {
    // Chup-chaap fail hone se behtar hai saaf error dena.
    throw new ApiError(
      503,
      "Email service is not configured. Please contact support."
    );
  }

  if (!cachedTransporter) {
    cachedTransporter = nodemailer.createTransport({
      host: SMTP_HOST,
      port: Number(SMTP_PORT) || 587,
      secure: Number(SMTP_PORT) === 465,
      requireTLS: true,
      auth: { user: SMTP_USER, pass: SMTP_PASS },
    });
  }

  return cachedTransporter;
};

const sendMail = async ({ to, subject, html, text }) => {
  const transporter = getTransporter();
  // Pehle `transporter.sendMail` callback-style tha aur uske andar `res` use
  // hota tha jo us scope me exist hi nahi karta. Ab promise-based hai.
  await transporter.sendMail({
    from: process.env.SMTP_FROM || process.env.SMTP_USER,
    to,
    subject,
    text,
    html,
  });
};

module.exports = { sendMail, isMailConfigured };
