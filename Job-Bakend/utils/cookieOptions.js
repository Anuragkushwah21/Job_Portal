/**
 * Auth cookie ke options ek hi jagah.
 *
 * Bug jo fix hua: pehle `sameSite: "Lax"` hardcoded tha. Netlify (frontend) aur
 * Render (backend) alag-alag sites hain, isliye browser cross-site request pe
 * na cookie store karta tha na bhejta tha — production me login kabhi tikta hi
 * nahi. Cross-site ke liye `sameSite: "None"` + `secure: true` chahiye.
 */
const isProduction = () => process.env.NODE_ENV === "production";

const authCookieOptions = () => ({
  httpOnly: true,
  secure: isProduction(),
  sameSite: isProduction() ? "None" : "Lax",
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 din — JWT expiry ke barabar
});

// clearCookie tabhi kaam karta hai jab options set karte waqt jaise hi ho.
const clearCookieOptions = () => ({
  httpOnly: true,
  secure: isProduction(),
  sameSite: isProduction() ? "None" : "Lax",
});

module.exports = { authCookieOptions, clearCookieOptions };
