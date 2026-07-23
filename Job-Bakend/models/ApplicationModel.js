const mongoose = require("mongoose");

const ApplicationSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
    },
    coverLetter: {
      type: String,
      required: true,
    },
    phone: {
      type: String,
      required: true,
    },
    address: {
      type: String,
      required: true,
    },
    // Ye field pehle thi hi nahi! postApplication body se `jobId` padhta tha
    // aur job lookup bhi karta tha, par use kabhi save nahi karta tha — yaani
    // employer ko pata hi nahi chalta tha ki application kis job ke liye hai.
    // (Purane documents me ye field nahi hogi, isliye required nahi rakha.)
    jobId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "job.model",
      index: true,
    },
    applicantID: {
      user: {
        type: mongoose.Schema.Types.ObjectId,
        // Model "user.model" naam se register hai; pehle ref: "user" tha jis se
        // koi bhi .populate() MissingSchemaError deta.
        ref: "user.model",
        required: true,
        index: true,
      },
      role: {
        type: String,
        required: true,
        enum: ["jobSeeker"],
      },
    },
    employerID: {
      user: {
        type: mongoose.Schema.Types.ObjectId,
        // Model "user.model" naam se register hai; pehle ref: "user" tha jis se
        // koi bhi .populate() MissingSchemaError deta.
        ref: "user.model",
        required: true,
        index: true,
      },
      role: {
        type: String,
        required: true,
        enum: ["employer"],
      },
    },
    resume: {
      public_id: {
        type: String,
        required: true,
      },
      url: { type: String, required: true },
    },
  },
  { timestamps: true }
);

const ApplicationModel = mongoose.model("Application", ApplicationSchema);
module.exports = ApplicationModel;
