const jobModel = require("../models/job.model");
const asyncHandler = require("../utils/asyncHandler");
const ApiError = require("../utils/ApiError");

const asString = (value) => (typeof value === "string" ? value.trim() : "");

// Client sirf ye fields set kar sakta hai. Pehle `findByIdAndUpdate(id, req.body)`
// seedha chalta tha — attacker `postedBy`, `expired`, `createdAt` kuch bhi
// overwrite kar sakta tha (mass assignment).
const UPDATABLE_FIELDS = [
  "title",
  "description",
  "category",
  "country",
  "keySkill",
  "jobType",
  "location",
  "fixedSalary",
  "salaryFrom",
  "salaryTo",
  "expired",
];

const pickUpdatableFields = (body) =>
  UPDATABLE_FIELDS.reduce((acc, field) => {
    if (body[field] !== undefined) acc[field] = body[field];
    return acc;
  }, {});

class JobController {
  static jobPosting = asyncHandler(async (req, res) => {
    if (req.UserData.role !== "employer") {
      throw new ApiError(403, "You are not authorized to post a job!");
    }

    const title = asString(req.body.title);
    const description = asString(req.body.description);
    const category = asString(req.body.category);
    const country = asString(req.body.country);
    const keySkill = asString(req.body.keySkill);
    const jobType = asString(req.body.jobType);
    const location = asString(req.body.location);
    const fixedSalary = asString(req.body.fixedSalary);
    const salaryFrom = asString(req.body.salaryFrom);
    const salaryTo = asString(req.body.salaryTo);

    if (
      !title ||
      !description ||
      !category ||
      !country ||
      !keySkill ||
      !jobType ||
      !location
    ) {
      throw new ApiError(400, "All fields are required!");
    }

    if ((!salaryFrom || !salaryTo) && !fixedSalary) {
      throw new ApiError(
        400,
        "Please provide either salary range or fixed salary."
      );
    }

    if (salaryFrom && salaryTo && fixedSalary) {
      throw new ApiError(
        400,
        "Provide either salary range or fixed salary, not both."
      );
    }

    const jobPost = await jobModel.create({
      title,
      description,
      category,
      country,
      keySkill,
      jobType,
      location,
      fixedSalary: fixedSalary || undefined,
      salaryFrom: salaryFrom || undefined,
      salaryTo: salaryTo || undefined,
      postedBy: req.UserData._id,
    });

    return res.status(201).json({
      status: "success",
      message: "Job posted successfully.",
      jobPost,
    });
  });

  static getJobById = asyncHandler(async (req, res) => {
    const job = await jobModel.findById(req.params.id);

    // Pehle job na milne par bhi 200 + { job: null } jata tha, jis se frontend
    // `job.title` padhte hi crash kar jata tha.
    if (!job) {
      throw new ApiError(404, "Job not found");
    }

    return res.status(200).json({ status: "success", job });
  });

  static getEmployerJobs = asyncHandler(async (req, res) => {
    const { role, _id, name } = req.UserData;

    if (role !== "employer") {
      throw new ApiError(403, "You are not authorized to access this data");
    }

    // Sirf whitelisted fields pe sort — pehle query param seedha sort object
    // me chala jata tha.
    const allowedSortFields = ["createdAt", "updatedAt", "title"];
    const sortBy = allowedSortFields.includes(req.query.sortBy)
      ? req.query.sortBy
      : "createdAt";
    const order = req.query.order === "asc" ? 1 : -1;

    const jobs = await jobModel
      .find({ postedBy: _id })
      .sort({ [sortBy]: order });

    // Khali list error nahi hai. Pehle yahan 404 jata tha, isliye naye employer
    // ko "Failed to fetch jobs." dikhta tha.
    return res.status(200).json({
      status: "success",
      message: `Jobs Posted by ${name}`,
      jobs,
    });
  });

  static getAllJobs = asyncHandler(async (req, res) => {
    const allowedSortFields = ["createdAt", "updatedAt", "title"];
    const sort = allowedSortFields.includes(req.query.sort)
      ? req.query.sort
      : "createdAt";
    const sortOrder = req.query.order === "asc" ? 1 : -1;

    // `{ expired: false }` ki jagah `$ne: true` — taaki wo purane documents
    // bhi list me aayein jinme `expired` field hai hi nahi.
    const jobList = await jobModel
      .find({ expired: { $ne: true } })
      .sort({ [sort]: sortOrder });

    return res.status(200).json({
      status: "success",
      message: "List of jobs",
      data: jobList,
    });
  });

  static updateJob = asyncHandler(async (req, res) => {
    if (req.UserData.role !== "employer") {
      throw new ApiError(403, "You are not authorized to update jobs");
    }

    const job = await jobModel.findById(req.params.id);
    if (!job) {
      throw new ApiError(404, "Job not found");
    }

    // IDOR fix: pehle sirf role check hota tha, ye nahi ki job isi employer ka
    // hai — koi bhi employer kisi doosre ka job edit kar sakta tha.
    if (String(job.postedBy) !== String(req.UserData._id)) {
      throw new ApiError(403, "You can only update your own jobs");
    }

    const updatedJob = await jobModel.findByIdAndUpdate(
      req.params.id,
      pickUpdatableFields(req.body),
      { new: true, runValidators: true }
    );

    return res.status(200).json({
      status: "success",
      message: "Job updated successfully",
      updatedJob,
    });
  });

  static deleteJob = asyncHandler(async (req, res) => {
    // IDOR fix: pehle yahan na role check tha na ownership — koi bhi logged-in
    // user (jobSeeker bhi) kisi ka bhi job delete kar sakta tha.
    if (req.UserData.role !== "employer") {
      throw new ApiError(403, "You are not authorized to delete jobs");
    }

    const job = await jobModel.findById(req.params.id);
    if (!job) {
      throw new ApiError(404, "Job not found");
    }

    if (String(job.postedBy) !== String(req.UserData._id)) {
      throw new ApiError(403, "You can only delete your own jobs");
    }

    await job.deleteOne();

    return res
      .status(200)
      .json({ status: "success", message: "Job deleted successfully" });
  });
}

module.exports = JobController;
