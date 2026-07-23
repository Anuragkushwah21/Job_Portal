/**
 * Expected (client-facing) errors ke liye. Inka message user ko dikhta hai;
 * baaki sab errors global handler me generic 500 ban jate hain taaki internal
 * details leak na ho.
 */
class ApiError extends Error {
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

module.exports = ApiError;
