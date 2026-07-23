const mongoose = require("mongoose");

const categorySchema = new mongoose.Schema(
  {
    categoryName: {
      type: String,
      required: true,
    },
    icon: {
      type: String,
      required: true,
    },
    postedBy: {
      type: mongoose.Schema.ObjectId,
      // Model "user.model" naam se register hai; pehle ref: "user" tha.
      ref: "user.model",
      required: true,
      index: true,
    },
  },
  { timestamps: true }
);

const CategoryModel = mongoose.model("category", categorySchema);
module.exports = CategoryModel;
