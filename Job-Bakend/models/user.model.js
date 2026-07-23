const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    phone: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    role: {
      type: String,
      required: true,
      default: "jobSeeker",
      // Pehle koi enum nahi tha — client `role: "admin"` ya kuch bhi bhej kar
      // save kar sakta tha.
      enum: ["jobSeeker", "employer"],
    },
    password: {
      type: String,
      required: true,
      // Pehle signUp/signIn/getUser sabhi responses me bcrypt hash chala jata
      // tha. Ab default queries password return hi nahi karti; jahan zarurat
      // hai wahan explicitly .select("+password") karna padta hai.
      select: false,
    },
    image: {
      public_id: { type: String },
      url: { type: String },
    },
    // Forgot-password flow ke fields. Pehle controller `$set: { token }` karta
    // tha jabki schema me `token` field tha hi nahi -> mongoose strict mode use
    // chup-chaap drop kar deta tha, isliye reset link kabhi valid nahi hota tha.
    resetPasswordToken: {
      type: String,
      select: false,
    },
    resetPasswordExpires: {
      type: Date,
      select: false,
    },
  },
  { timestamps: true }
);

// NOTE: model ka naam jaanbujh kar "user.model" hi rakha hai. Ise "user" karne
// par mongoose collection `user.models` se badal kar `users` ho jayegi aur
// maujooda saare users orphan ho jayenge.
const userModel = mongoose.model("user.model", userSchema);
module.exports = userModel;
