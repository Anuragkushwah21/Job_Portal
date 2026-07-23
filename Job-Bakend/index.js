const express = require("express");
const dotenv = require("dotenv");
dotenv.config({ path: "./.env" });

const path = require("path");
const cors = require("cors");
const helmet = require("helmet");
const cookieParser = require("cookie-parser");
const fileupload = require("express-fileupload");
const cloudinary = require("cloudinary").v2;

const database = require("./db/db_connection");
const route = require("./routes/path.js");
const errorHandler = require("./middleware/errorHandler");

// --- Env validation ---------------------------------------------------------
// Pehle in me se kuch bhi missing ho to pata hi nahi chalta tha: JWT_SECRET
// undefined hone par jwt.sign runtime pe throw karta aur request hang ho jati.
const REQUIRED_ENV = ["LIVE_URL", "JWT_SECRET"];
const missingEnv = REQUIRED_ENV.filter((key) => !process.env[key]);
if (missingEnv.length) {
  console.error(`Missing required env variables: ${missingEnv.join(", ")}`);
  process.exit(1);
}

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLINT_NAME,
  api_key: process.env.CLOUDINARY_CLINT_API,
  api_secret: process.env.CLOUDINARY_CLINT_SECRET,
});

const app = express();

app.use(helmet());

// --- CORS -------------------------------------------------------------------
// Pehle origin code me hardcoded tha ("http://localhost:5173") aur production
// wala origin comment kiya hua tha — deploy karte hi frontend block ho jata tha.
// Ab CLIENT_URL env se aata hai (comma se ek se zyada origins bhi de sakte ho).
const allowedOrigins = (process.env.CLIENT_URL || "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      // curl / server-to-server requests ka origin nahi hota — unhe allow karo.
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error(`Origin ${origin} not allowed by CORS`));
    },
    credentials: true,
  })
);

app.use(cookieParser());
// Body size limit — pehle koi limit nahi thi.
app.use(express.json({ limit: "100kb" }));
app.use(express.urlencoded({ extended: true, limit: "100kb" }));

app.use(
  fileupload({
    useTempFiles: true,
    tempFileDir: path.join(__dirname, "tmp"),
    // Pehle upload size unlimited tha. (Temp files ab controllers me upload ke
    // baad delete hoti hain — pehle 94 files pade rehte the.)
    limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
    abortOnLimit: true,
    responseOnLimit: "File too large. Maximum size is 5 MB.",
  })
);

app.get("/health", (req, res) => res.json({ status: "ok" }));

app.use("/api", route);

// Unknown route -> JSON 404 (pehle Express ka default HTML page aata tha)
app.use((req, res) => {
  res.status(404).json({ status: "failed", message: "Route not found" });
});

// Global error handler sabse aakhir me. Iske bina async errors kahin handle
// hi nahi hote the aur client requests hang ho jati thi.
app.use(errorHandler);

const PORT = process.env.PORT || 4000;

const start = async () => {
  try {
    // Pehle database() ko await kiye bina call kiya jata tha aur uske andar ka
    // catch error nigal leta tha — server DB ke bina bhi "chalu" ho jata tha.
    await database();
    app.listen(PORT, () => {
      console.log(`Server is running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error.message);
    process.exit(1);
  }
};

start();
