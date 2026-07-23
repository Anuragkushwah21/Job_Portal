const jwt = require("jsonwebtoken");
const userModel = require("../models/user.model.js");
const asyncHandler = require("../utils/asyncHandler");
const ApiError = require("../utils/ApiError");

/**
 * Pehle `jwt.verify` bina try/catch ke tha — expired ya tampered token aate hi
 * ye async middleware throw karta tha, Express 4 use catch nahi karta, aur
 * request hamesha ke liye hang ho jati thi (+ unhandled rejection).
 *
 * Doosra bug: agar user DB se delete ho chuka ho to `userData` null hota tha
 * aur wahi `req.UserData` me set ho jata tha — phir har controller me
 * `const { role } = req.UserData` crash karta tha.
 */
const verifyToken = asyncHandler(async (req, res, next) => {
  const { token } = req.cookies;

  if (!token) {
    throw new ApiError(401, "Unauthorized. Please log in.");
  }

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    // Invalid/expired token — stale cookie clear kar do taaki client loop me na phanse.
    res.clearCookie("token");
    throw new ApiError(401, "Session expired. Please log in again.");
  }

  const userData = await userModel.findById(payload.id);
  if (!userData) {
    res.clearCookie("token");
    throw new ApiError(401, "User no longer exists. Please log in again.");
  }

  req.UserData = userData;
  next();
});

module.exports = verifyToken;
