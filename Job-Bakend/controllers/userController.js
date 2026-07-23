const crypto = require("crypto");
const userModel = require("../models/user.model.js");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const cloudinary = require("cloudinary").v2;
const fs = require("fs/promises");

const asyncHandler = require("../utils/asyncHandler");
const ApiError = require("../utils/ApiError");
const { sendMail, isMailConfigured } = require("../utils/mailer");
const {
  authCookieOptions,
  clearCookieOptions,
} = require("../utils/cookieOptions");

const MIN_PASSWORD_LENGTH = 6;
const RESET_TOKEN_TTL_MS = 60 * 60 * 1000; // 1 ghanta

// Profile image upload rules. Pehle koi validation nahi thi — client `.exe`,
// `.pdf` ya 0-byte file bhi "image" field me bhej sakta tha aur wo seedha
// Cloudinary pe chala jata tha.
const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
];
const MAX_IMAGE_BYTES = 2 * 1024 * 1024; // 2 MB

/**
 * Cloudinary keys na hone par upload ek uljhe hue 500 ke saath fail hota tha.
 * Mailer wale `isMailConfigured()` ki tarah pehle hi saaf message dete hain.
 */
const isCloudinaryConfigured = () => {
  const { cloud_name: cloudName, api_key: apiKey, api_secret: apiSecret } =
    cloudinary.config();
  return Boolean(cloudName && apiKey && apiSecret);
};

/**
 * NoSQL injection guard. Pehle `findOne({ email, role })` me body ka raw value
 * jata tha — `{"email": {"$ne": null}}` bhej kar user enumerate kiya ja sakta
 * tha. String() forcibly primitive bana deta hai.
 */
const asString = (value) =>
  typeof value === "string" ? value.trim() : value == null ? "" : "";

/** Response me kabhi password hash / reset token na jaaye. */
const publicUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  phone: user.phone,
  role: user.role,
  image: user.image,
  createdAt: user.createdAt,
  updatedAt: user.updatedAt,
});

const signToken = (userId) =>
  jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn: "7d" });

const hashResetToken = (token) =>
  crypto.createHash("sha256").update(token).digest("hex");

/** Cloudinary upload ke baad temp file hatao — pehle tmp/ me 94 files pade the. */
const removeTempFile = async (filePath) => {
  if (!filePath) return;
  try {
    await fs.unlink(filePath);
  } catch {
    /* cleanup best-effort hai */
  }
};

class userController {
  static signUp = asyncHandler(async (req, res) => {
    const name = asString(req.body.name);
    const email = asString(req.body.email).toLowerCase();
    const phone = asString(req.body.phone);
    const role = asString(req.body.role);
    const password = asString(req.body.password);
    const confirmPassword = asString(req.body.confirmPassword);

    if (!name || !email || !password || !phone || !role || !confirmPassword) {
      throw new ApiError(400, "All fields are required!");
    }

    // Role client se aata hai, isliye yahan bhi validate karo (model me enum bhi hai).
    if (!["jobSeeker", "employer"].includes(role)) {
      throw new ApiError(400, "Invalid role selected");
    }

    if (password !== confirmPassword) {
      throw new ApiError(400, "Password doesn't match");
    }

    // Server-side password rule — pehle 1 character ka password bhi chal jata tha.
    if (password.length < MIN_PASSWORD_LENGTH) {
      throw new ApiError(
        400,
        `Password must be at least ${MIN_PASSWORD_LENGTH} characters`
      );
    }

    if (await userModel.findOne({ email })) {
      throw new ApiError(409, "Email already exists");
    }

    if (await userModel.findOne({ phone })) {
      throw new ApiError(409, "Phone number already exists");
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const userData = await userModel.create({
      name,
      email,
      phone,
      password: hashedPassword,
      role,
    });

    res.cookie("token", signToken(userData._id), authCookieOptions());

    // Pehle response me `token` aur poora user document (password hash sameth)
    // jata tha — dono hi httpOnly cookie ka maqsad khatam kar dete the.
    return res.status(201).json({
      status: "success",
      message: "User registered successfully",
      data: publicUser(userData),
    });
  });

  static signIn = asyncHandler(async (req, res) => {
    const email = asString(req.body.email).toLowerCase();
    const password = asString(req.body.password);
    const role = asString(req.body.role);

    if (!email || !password || !role) {
      throw new ApiError(400, "All fields are required!");
    }

    // password ab schema me select:false hai, isliye explicitly maangna padta hai.
    const user = await userModel
      .findOne({ email, role })
      .select("+password");

    // Pehle "User not found" aur "Invalid password" alag messages the — isse
    // pata chal jata tha ki koi email registered hai ya nahi. Ab dono ek jaisa.
    if (!user || !(await bcrypt.compare(password, user.password))) {
      throw new ApiError(401, "Invalid email, password, or role");
    }

    res.cookie("token", signToken(user._id), authCookieOptions());

    return res.status(200).json({
      status: "success",
      message:
        user.role === "employer"
          ? "Employer Logged In successfully"
          : "JobSeeker Logged In successfully",
      data: publicUser(user),
    });
  });

  static getUser = asyncHandler(async (req, res) => {
    // req.UserData verifyToken se already aa chuka hai — dobara DB query ki
    // zarurat nahi thi. Aur response me token bhejna bhi bekaar tha.
    return res.status(200).json({
      status: "success",
      message: "user details found",
      data: publicUser(req.UserData),
    });
  });

  static signOut = asyncHandler(async (req, res) => {
    // clearCookie ke options set karte waqt jaise hone chahiye, warna
    // production me (sameSite:None; Secure) cookie clear hi nahi hoti.
    res.clearCookie("token", clearCookieOptions());
    return res
      .status(200)
      .json({ status: "success", message: "Logged out successfully!" });
  });

  static updatePassword = asyncHandler(async (req, res) => {
    const oldPassword = asString(req.body.oldPassword);
    const newPassword = asString(req.body.newPassword);
    const confirmPassword = asString(req.body.confirmPassword);

    if (!oldPassword || !newPassword || !confirmPassword) {
      throw new ApiError(400, "All fields are required");
    }

    if (newPassword !== confirmPassword) {
      throw new ApiError(400, "Password does not match");
    }

    if (newPassword.length < MIN_PASSWORD_LENGTH) {
      throw new ApiError(
        400,
        `Password must be at least ${MIN_PASSWORD_LENGTH} characters`
      );
    }

    const user = await userModel
      .findById(req.UserData._id)
      .select("+password");

    if (!user || !(await bcrypt.compare(oldPassword, user.password))) {
      throw new ApiError(401, "Current password is incorrect");
    }

    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();

    return res
      .status(200)
      .json({ status: "success", message: "Password updated successfully" });
  });

  static updateProfile = asyncHandler(async (req, res) => {
    const userId = req.UserData._id;

    // express-fileupload multipart body ke saare fields string me deta hai,
    // isliye JSON aur FormData dono request ek hi tarike se handle ho jati hain.
    // Sirf image badalni ho to name/email bhejna zaroori nahi — jo missing hai
    // wo purani value pe hi reh jayega.
    const name = asString(req.body.name) || req.UserData.name;
    const email =
      asString(req.body.email).toLowerCase() || req.UserData.email;
    const imageFile = req.files?.image;

    if (!name || !email) {
      throw new ApiError(400, "Name and email are required");
    }

    // Koi doosra user ye email to nahi le chuka?
    const emailOwner = await userModel.findOne({ email });
    if (emailOwner && String(emailOwner._id) !== String(userId)) {
      throw new ApiError(409, "This email is already registered");
    }

    const update = { name, email };

    // Pehle yahan `cloudinary` import hi nahi tha (ReferenceError), aur
    // `user.image.public_id` par crash hota tha kyunki `image` schema me tha
    // hi nahi. Upar se `catch (error) {}` bilkul khali tha — isliye request
    // hamesha ke liye hang ho jati thi.
    if (imageFile) {
      // Validation upload se PEHLE — warna koi bhi file Cloudinary pe chali
      // jati thi. Reject karne par bhi temp file hatana zaroori hai.
      if (!isCloudinaryConfigured()) {
        await removeTempFile(imageFile.tempFilePath);
        throw new ApiError(
          503,
          "Image uploads are not configured on the server"
        );
      }

      if (!ALLOWED_IMAGE_TYPES.includes(imageFile.mimetype)) {
        await removeTempFile(imageFile.tempFilePath);
        throw new ApiError(
          400,
          "Only JPG, PNG or WEBP images are allowed"
        );
      }

      if (imageFile.size > MAX_IMAGE_BYTES) {
        await removeTempFile(imageFile.tempFilePath);
        throw new ApiError(400, "Profile image must be 2 MB or smaller");
      }

      try {
        const uploaded = await cloudinary.uploader.upload(
          imageFile.tempFilePath,
          {
            folder: "profileApiImage",
            // Square thumbnail — full-size original store karne ka koi fayda
            // nahi tha, avatar har jagah chhota hi render hota hai.
            transformation: [
              { width: 400, height: 400, crop: "fill", gravity: "face" },
              { quality: "auto", fetch_format: "auto" },
            ],
          }
        );

        // Purani image tabhi delete karo jab nayi safal ho chuki ho.
        const oldPublicId = req.UserData.image?.public_id;
        if (oldPublicId) {
          await cloudinary.uploader
            .destroy(oldPublicId)
            .catch(() => {
              /* purani image delete na ho to bhi update rukna nahi chahiye */
            });
        }

        update.image = {
          public_id: uploaded.public_id,
          url: uploaded.secure_url,
        };
      } finally {
        await removeTempFile(imageFile.tempFilePath);
      }
    }

    // `{ new: true }` ke bina purana document return hota tha.
    const updatedUser = await userModel.findByIdAndUpdate(userId, update, {
      new: true,
      runValidators: true,
    });

    return res.status(200).json({
      status: "success",
      message: imageFile
        ? "Profile and photo updated successfully"
        : "Profile updated successfully",
      data: publicUser(updatedUser),
    });
  });

  static ForgotPassword = asyncHandler(async (req, res) => {
    const email = asString(req.body.email).toLowerCase();

    if (!email) {
      throw new ApiError(400, "Email is required");
    }

    // Ye check user lookup se PEHLE hona zaroori hai. Warna SMTP set na hone
    // par registered email ko 503 aur unregistered ko 200 milta — response ka
    // farq hi bata deta ki kaunsi email registered hai.
    if (!isMailConfigured()) {
      throw new ApiError(
        503,
        "Email service is not configured. Please contact support."
      );
    }

    // Hamesha ek hi response — warna attacker pata kar sakta hai ki kaunsi
    // email registered hai (pehle "This email does't exits." bhejte the).
    const genericResponse = {
      status: "success",
      message:
        "If an account exists for that email, a reset link has been sent.",
    };

    const userData = await userModel.findOne({ email });
    if (!userData) {
      return res.status(200).json(genericResponse);
    }

    // Pehle `randomstring.generate()` use hota tha jo import hi nahi tha
    // (aur package.json me bhi nahi). Node ka built-in crypto kaafi hai.
    const rawToken = crypto.randomBytes(32).toString("hex");

    // DB me sirf hash store hota hai — DB leak hone par bhi token use nahi
    // ho sakta. Aur expiry bhi hai (pehle token kabhi expire hi nahi hota tha).
    userData.resetPasswordToken = hashResetToken(rawToken);
    userData.resetPasswordExpires = new Date(Date.now() + RESET_TOKEN_TTL_MS);
    await userData.save();

    const clientUrl = (process.env.CLIENT_URL || "http://localhost:5173")
      .split(",")[0]
      .trim();
    const resetLink = `${clientUrl}/reset-password?token=${rawToken}`;

    try {
      // Pehle ye `this.sendResetPasswordMail(...)` tha. Route handler ke roop me
      // pass hone par `this` undefined hota hai (class body strict mode) -> TypeError.
      await sendMail({
        to: userData.email,
        subject: "Reset your PN Job Portal password",
        text: `Reset your password: ${resetLink} (link 1 hour me expire ho jayega)`,
        html: `<p>Hi ${userData.name},</p>
               <p>Please click <a href="${resetLink}">here</a> to reset your password.</p>
               <p>This link will expire in 1 hour. Agar aapne request nahi ki thi to is mail ko ignore kar dein.</p>`,
      });
    } catch (error) {
      // Mail fail hua to token bekaar hai — use hata do.
      userData.resetPasswordToken = undefined;
      userData.resetPasswordExpires = undefined;
      await userData.save();

      // IMPORTANT: error client tak mat pahunchao. Warna registered email par
      // 500 aur unregistered par 200 aayega — yaani mail bhejne me dikkat hote
      // hi email enumeration wapas khul jayega. Server side log kaafi hai.
      console.error("Failed to send reset password email:", error.message);
    }

    // Chahe mail gaya ho ya nahi, response hamesha ek jaisa.
    return res.status(200).json(genericResponse);
  });

  static ResetPassword = asyncHandler(async (req, res) => {
    // Token query me aata hai; body wala fallback purane clients ke liye.
    const rawToken = asString(req.query.token) || asString(req.body.token);
    const password = asString(req.body.password);

    if (!rawToken) {
      throw new ApiError(400, "Reset token is missing");
    }

    if (password.length < MIN_PASSWORD_LENGTH) {
      throw new ApiError(
        400,
        `Password must be at least ${MIN_PASSWORD_LENGTH} characters`
      );
    }

    const user = await userModel
      .findOne({
        resetPasswordToken: hashResetToken(rawToken),
        resetPasswordExpires: { $gt: new Date() },
      })
      .select("+resetPasswordToken +resetPasswordExpires");

    if (!user) {
      // Pehle ye case 400 ke saath `success: true` bhejta tha — contradictory.
      throw new ApiError(400, "This link is invalid or has expired");
    }

    user.password = await bcrypt.hash(password, 10);
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    return res.status(200).json({
      status: "success",
      message: "Password has been updated successfully",
    });
  });
}

module.exports = userController;
