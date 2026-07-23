const express = require("express");
const rateLimit = require("express-rate-limit");

const userController = require("../controllers/userController");
const verifyToken = require("../middleware/verifyToken");
const JobController = require("../controllers/JobController");
const ApplicationController = require("../controllers/ApplicationController");
const CategoryController = require("../controllers/CategoryController");

const route = express.Router();

// Auth endpoints pe rate limit — pehle koi limit nahi thi, /signIn aur
// /forgotPassword pe brute force bilkul khula tha.
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    status: "failed",
    message: "Too many attempts. Please try again in 15 minutes.",
  },
});

const passwordResetLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    status: "failed",
    message: "Too many password reset requests. Please try again later.",
  },
});

// ---------------------------------------------------------------- user routes
route.post("/signUp", authLimiter, userController.signUp);
route.post("/signIn", authLimiter, userController.signIn);
route.get("/getUser", verifyToken, userController.getUser);
route.post("/signOut", verifyToken, userController.signOut);
route.post("/updatePassword", verifyToken, userController.updatePassword);
route.post("/updateProfile", verifyToken, userController.updateProfile);
route.post(
  "/forgotPassword",
  passwordResetLimiter,
  userController.ForgotPassword
);
route.post(
  "/resetPassword",
  passwordResetLimiter,
  userController.ResetPassword
);

// ----------------------------------------------------------------- job routes
// NOTE: /jobList aur /job/:id ab public hain. Pehle in par bhi verifyToken tha,
// yaani job portal pe koi visitor login kiye bina job dekh hi nahi sakta tha.
route.get("/jobList", JobController.getAllJobs);
route.get("/job/:id", JobController.getJobById);

route.post("/jobPost", verifyToken, JobController.jobPosting);
route.get("/employerJobs", verifyToken, JobController.getEmployerJobs);
route.delete("/delete/:id", verifyToken, JobController.deleteJob);
route.put("/update/:id", verifyToken, JobController.updateJob);

// --------------------------------------------------------- application routes
route.post(
  "/postApplication",
  verifyToken,
  ApplicationController.postApplication
);
route.get(
  "/employer/getall",
  verifyToken,
  ApplicationController.employerGetAllApplications
);
route.get(
  "/jobSeeker/getall",
  verifyToken,
  ApplicationController.jobSeekerGetAllApplications
);
route.delete(
  "/jobSeekerDelete/:id",
  verifyToken,
  ApplicationController.jobSeekerDeleteApplication
);

// ------------------------------------------------------------ category routes
route.post("/categoryInsert", verifyToken, CategoryController.CategoryInsert);
route.get("/getallCategory", CategoryController.getallCategory);
route.get("/getCategoryById/:id", CategoryController.getAllCategoryById);
route.get("/categoryJob/:cName", CategoryController.JobGetByCategory);
route.get(
  "/employerCategory",
  verifyToken,
  CategoryController.getEmployerCategory
);
route.delete(
  "/deleteCategory/:id",
  verifyToken,
  CategoryController.deleteCategory
);

module.exports = route;
