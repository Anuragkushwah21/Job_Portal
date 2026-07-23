const Category = require("../models/category");
const jobModel = require("../models/job.model");
const asyncHandler = require("../utils/asyncHandler");
const ApiError = require("../utils/ApiError");

const asString = (value) => (typeof value === "string" ? value.trim() : "");

class CategoryController {
  static CategoryInsert = asyncHandler(async (req, res) => {
    const { role, _id: postedBy } = req.UserData;

    if (role !== "employer") {
      throw new ApiError(403, "You are not authorized to insert categories!");
    }

    const categoryName = asString(req.body.categoryName);
    const icon = asString(req.body.icon);

    if (!categoryName || !icon) {
      throw new ApiError(400, "Category name and icon are required.");
    }

    const saveCategory = await Category.create({
      categoryName,
      icon,
      postedBy,
    });

    return res.status(201).json({
      status: "success",
      message: "Category saved successfully.",
      saveCategory,
    });
  });

  static getallCategory = asyncHandler(async (req, res) => {
    const data = await Category.find().sort({ createdAt: -1 });
    return res.status(200).json({ success: true, data });
  });

  static getAllCategoryById = asyncHandler(async (req, res) => {
    const category = await Category.findById(req.params.id);

    if (!category) {
      throw new ApiError(404, "Category not found");
    }

    // Response key ka naam pehle `job` tha jabki ye category hai. `category`
    // sahi naam hai; `job` backward-compatibility ke liye rakha hai.
    return res
      .status(200)
      .json({ status: "success", category, job: category });
  });

  static JobGetByCategory = asyncHandler(async (req, res) => {
    const cName = asString(req.params.cName);

    // Pehle yahan `req.status(400)` tha (res ki jagah req) — wo function hi
    // nahi hai, isliye ye branch khud crash karta. Waise bhi find() kabhi null
    // return nahi karta, sirf khali array — to check bekaar tha.
    const categoryList = await jobModel
      .find({ category: cName, expired: { $ne: true } })
      .sort({ createdAt: -1 });

    return res.status(200).json({ success: true, categoryList });
  });

  static getEmployerCategory = asyncHandler(async (req, res) => {
    const { role, _id, name } = req.UserData;

    if (role !== "employer") {
      throw new ApiError(403, "You are not authorized to access this data.");
    }

    const validSortFields = ["createdAt", "updatedAt", "categoryName"];
    const sortBy = validSortFields.includes(req.query.sortBy)
      ? req.query.sortBy
      : "createdAt";
    const order = req.query.order === "asc" ? 1 : -1;

    const category = await Category.find({ postedBy: _id }).sort({
      [sortBy]: order,
    });

    // Khali list error nahi hai — pehle yahan 404 jata tha.
    return res.status(200).json({
      status: "success",
      message: `Categories posted by ${name}`,
      category,
    });
  });

  static deleteCategory = asyncHandler(async (req, res) => {
    // IDOR fix: pehle na role check tha na ownership — koi bhi logged-in user
    // kisi ki bhi category delete kar sakta tha.
    if (req.UserData.role !== "employer") {
      throw new ApiError(403, "You are not authorized to delete categories");
    }

    const category = await Category.findById(req.params.id);
    if (!category) {
      throw new ApiError(404, "Category not found");
    }

    if (String(category.postedBy) !== String(req.UserData._id)) {
      throw new ApiError(403, "You can only delete your own categories");
    }

    await category.deleteOne();

    return res
      .status(200)
      .json({ status: "success", message: "Category deleted successfully" });
  });
}

module.exports = CategoryController;
