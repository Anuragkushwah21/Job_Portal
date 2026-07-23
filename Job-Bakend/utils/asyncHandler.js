/**
 * Express 4 async route handlers ke rejections khud catch nahi karta.
 * Pehle isi wajah se kai jagah error hone par response bhejte hi nahi the
 * (sirf console.log) aur client hamesha ke liye hang ho jata tha.
 *
 * Har handler ko isme wrap karne se error seedha global error handler tak
 * pahunchta hai aur client ko hamesha koi na koi response milta hai.
 */
const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

module.exports = asyncHandler;
