/* eslint-disable no-unused-vars */
const ApiError = require("../utils/ApiError");

/**
 * Global error handler. Pehle app me koi error handler tha hi nahi — jo bhi
 * error async controller se nikalta tha wo kahin handle nahi hota tha aur
 * client ki request hamesha ke liye hang ho jati thi.
 *
 * Express error middleware ke 4 arguments hone zaroori hain, isliye `next`
 * use na hone par bhi rakhna padta hai.
 */
const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || "Internal server error";

  // Mongoose: invalid ObjectId (e.g. /api/job/abc)
  if (err.name === "CastError") {
    statusCode = 400;
    message = "Invalid id format";
  }

  // Mongoose: schema validation
  if (err.name === "ValidationError") {
    statusCode = 400;
    message = Object.values(err.errors)
      .map((e) => e.message)
      .join(", ");
  }

  // Mongo: duplicate key (email/phone already exists)
  if (err.code === 11000) {
    statusCode = 409;
    const field = Object.keys(err.keyValue || {})[0] || "field";
    message = `This ${field} is already registered`;
  }

  // Unexpected errors ka asli message client ko mat bhejo — internal details
  // (stack, driver messages) leak ho sakte hain.
  if (!(err instanceof ApiError) && statusCode === 500) {
    console.error("Unhandled error:", err);
    message = "Internal server error";
  }

  res.status(statusCode).json({ status: "failed", message });
};

module.exports = errorHandler;
