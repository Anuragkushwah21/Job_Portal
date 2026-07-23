const mongoose = require("mongoose");

const database = async () => {
  if (!process.env.LIVE_URL) {
    throw new Error("LIVE_URL environment variable is not set.");
  }

  // Pehle yahan try/catch tha jo error sirf console pe print karta tha aur
  // server phir bhi normally start ho jata tha — DB ke bina har request fail
  // hoti thi par bahar se sab theek dikhta tha. Ab error upar jata hai aur
  // index.js process band kar deta hai.
  await mongoose.connect(process.env.LIVE_URL);
  console.log("Database connected successfully!");
};

module.exports = database;
