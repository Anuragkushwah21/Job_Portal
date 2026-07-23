const fs = require("fs/promises");
const ApplicationModel = require("../models/ApplicationModel");
const jobModel = require("../models/job.model");
const cloudinary = require("cloudinary").v2;
const asyncHandler = require("../utils/asyncHandler");
const ApiError = require("../utils/ApiError");

const ALLOWED_RESUME_FORMATS = [
  "image/png",
  "application/pdf",
  "image/jpeg",
  "image/webp",
];

const asString = (value) => (typeof value === "string" ? value.trim() : "");

/** Upload ke baad temp file hatao — pehle tmp/ me 94 files jama ho gayi thi. */
const removeTempFile = async (filePath) => {
  if (!filePath) return;
  try {
    await fs.unlink(filePath);
  } catch {
    /* cleanup best-effort hai */
  }
};

class ApplicationController {
  /**
   * Pehle is method me har validation ke baad `return` missing tha — response
   * bhejne ke baad bhi code aage chalta rehta tha. Nateeja:
   *   - `req.files` null hone par `const { resume } = req.files` -> TypeError
   *   - baaki cases me "Cannot set headers after they are sent"
   * Aur `console.err(...)` (aisa koi function nahi hai) khud throw karta tha.
   */
  static postApplication = asyncHandler(async (req, res) => {
    if (req.UserData.role === "employer") {
      throw new ApiError(
        403,
        "Employer not allowed to access this resource"
      );
    }

    if (!req.files || !req.files.resume) {
      throw new ApiError(400, "Resume file is required.");
    }

    const { resume } = req.files;

    if (!ALLOWED_RESUME_FORMATS.includes(resume.mimetype)) {
      await removeTempFile(resume.tempFilePath);
      throw new ApiError(
        400,
        "Invalid file type. Please upload a PDF, PNG, JPEG or WEBP file."
      );
    }

    const name = asString(req.body.name);
    const email = asString(req.body.email);
    const coverLetter = asString(req.body.coverLetter);
    const phone = asString(req.body.phone);
    const address = asString(req.body.address);
    const jobId = asString(req.body.jobId);

    if (!name || !email || !coverLetter || !phone || !address) {
      await removeTempFile(resume.tempFilePath);
      throw new ApiError(400, "Please fill all fields");
    }

    if (!jobId) {
      await removeTempFile(resume.tempFilePath);
      throw new ApiError(400, "Job id is required");
    }

    const jobDetails = await jobModel.findById(jobId);
    if (!jobDetails) {
      await removeTempFile(resume.tempFilePath);
      throw new ApiError(404, "Job not found");
    }

    // Ek job pe ek hi baar apply — pehle koi check nahi tha, duplicate
    // applications ban jati thi.
    const alreadyApplied = await ApplicationModel.findOne({
      jobId: jobDetails._id,
      "applicantID.user": req.UserData._id,
    });
    if (alreadyApplied) {
      await removeTempFile(resume.tempFilePath);
      throw new ApiError(409, "You have already applied for this job");
    }

    let cloudinaryResponse;
    try {
      cloudinaryResponse = await cloudinary.uploader.upload(
        resume.tempFilePath,
        // `resource_type: "auto"` ke bina PDF ko image samajh kar upload hota
        // tha aur file corrupt/fail ho jati thi.
        { resource_type: "auto", folder: "resumes" }
      );
    } catch (error) {
      // Corrupt/unreadable file client ki galti hai — use 400 dena chahiye,
      // generic 500 "Internal server error" nahi (jisme user ko pata hi nahi
      // chalta ki kya galat hua).
      console.error("Cloudinary upload failed:", error.message);
      if (error.http_code >= 400 && error.http_code < 500) {
        throw new ApiError(
          400,
          "Resume file could not be read. Please upload a valid PDF or image."
        );
      }
      throw new ApiError(502, "Failed to upload resume. Please try again.");
    } finally {
      await removeTempFile(resume.tempFilePath);
    }

    if (!cloudinaryResponse?.secure_url) {
      throw new ApiError(502, "Failed to upload resume. Please try again.");
    }

    const application = await ApplicationModel.create({
      name,
      email,
      coverLetter,
      phone,
      address,
      jobId: jobDetails._id,
      applicantID: { user: req.UserData._id, role: "jobSeeker" },
      employerID: { user: jobDetails.postedBy, role: "employer" },
      resume: {
        public_id: cloudinaryResponse.public_id,
        url: cloudinaryResponse.secure_url,
      },
    });

    return res.status(201).json({
      success: true,
      message: "Application submitted!",
      application,
    });
  });

  static employerGetAllApplications = asyncHandler(async (req, res) => {
    const { role, _id } = req.UserData;

    // Pehle `return` missing tha — jobSeeker ko error bhejne ke baad bhi
    // aage query chal jati thi aur do baar response bhejne ki koshish hoti thi.
    if (role !== "employer") {
      throw new ApiError(
        403,
        "Job Seeker not allowed to access this resource."
      );
    }

    const applications = await ApplicationModel.find({
      "employerID.user": _id,
    }).sort({ createdAt: -1 });

    return res.status(200).json({ success: true, applications });
  });

  static jobSeekerGetAllApplications = asyncHandler(async (req, res) => {
    const { role, _id } = req.UserData;

    if (role !== "jobSeeker") {
      throw new ApiError(403, "Employer not allowed to access this resource.");
    }

    const applications = await ApplicationModel.find({
      "applicantID.user": _id,
    }).sort({ createdAt: -1 });

    return res.status(200).json({ success: true, applications });
  });

  static jobSeekerDeleteApplication = asyncHandler(async (req, res) => {
    if (req.UserData.role !== "jobSeeker") {
      throw new ApiError(
        403,
        "Employers are not allowed to access this resource."
      );
    }

    const application = await ApplicationModel.findById(req.params.id);
    if (!application) {
      throw new ApiError(404, "Application not found.");
    }

    // IDOR fix: pehle sirf role check hota tha. Koi bhi jobSeeker kisi bhi
    // doosre candidate ka application delete kar sakta tha.
    if (String(application.applicantID.user) !== String(req.UserData._id)) {
      throw new ApiError(403, "You can only delete your own applications");
    }

    // Cloudinary se resume bhi hatao — pehle orphan files pade rehte the.
    if (application.resume?.public_id) {
      await cloudinary.uploader
        .destroy(application.resume.public_id, { resource_type: "raw" })
        .catch(() => {
          /* resume delete na ho to bhi application delete hona chahiye */
        });
    }

    await application.deleteOne();

    return res.status(200).json({
      success: true,
      message: "Application deleted successfully!",
    });
  });
}

module.exports = ApplicationController;
