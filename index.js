"use strict";

const dotenv = require("dotenv");
dotenv.config();

const express = require("express");
const mongoose = require("mongoose");
const cookieParser = require("cookie-parser");
const cors = require("cors");

const { notFound, errorHandler } = require("./middlewares/globalErrorHandler");
const authRoutes = require("./routes/auth.js");
const testimonialRoutes = require("./routes/testimonial.js");
const requestRoutes = require("./routes/request.js");
const holidayHomeRoutes = require("./routes/home.js");
const packageRoutes = require("./routes/package.js");
const homePageRoutes = require("./routes/homepage.js");
const aboutRoutes = require("./routes/about.js");
const apartmentRoutes = require("./routes/apartment.js");
const orderRoutes = require("./routes/order.js");
const nespressopageRoutes = require("./routes/nespressopage.js");
const nespressopMachineRoutes = require("./routes/nespressomachine.js");
const nespressopCapsuleRoutes = require("./routes/nespressocapsule.js");
const nespressopAccessoryRoutes = require("./routes/nespressoaccessory.js");
const kiswahiliPageRoutes = require("./routes/kiswahilipage.js");
const galleryPageRoutes = require("./routes/gallerypage.js");
const galleryCategoryRoutes = require("./routes/gallerycategory.js");
const photoRoutes = require("./routes/photo.js");

const app = express();

const allowedOrigins = [
  "https://clientkmg.vercel.app/",
  "https://kaimaembe.com",
  "https://www.kaimaembe.com",
  "http://www.kaimaembe.com",
  "http://localhost:5000",
  "http://localhost:5173",
  "http://kaimaembe.com",
];

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(
  cors({
    origin: function (origin, callback) {
      if (!origin) return callback(null, true);
      if (allowedOrigins.includes(origin)) return callback(null, true);
      return callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
  })
);

// ── MongoDB ────────────────────────────────────────────────────────────────
// Connect once per container lifetime. The isConnected guard means warm
// invocations skip the connect() call entirely and go straight to next().
let isConnected = false;

async function connectDB() {
  if (isConnected) return;
  await mongoose.connect(process.env.MONGOURL);
  isConnected = true;
  console.log("MongoDB connected");
}

// Must be registered BEFORE routes so every request waits for the connection.
app.use(async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (err) {
    console.error("MongoDB connection error:", err);
    res.status(500).json({ success: false, message: "Database connection failed" });
  }
});

// ── Routes ──────────────────────────────────────────────────────────────────
app.get("/", (req, res) => res.send("Welcome to KM Tours API"));
app.use("/api/v2/homepage", homePageRoutes);
app.use("/api/v1/auth", authRoutes);
app.use("/api/testimonial", testimonialRoutes);
app.use("/api/request", requestRoutes);
app.use("/api/v2/holiday-home", holidayHomeRoutes);
app.use("/api/package", packageRoutes);
app.use("/api/v2/about", aboutRoutes);
app.use("/api/v2/apartment", apartmentRoutes);
app.use("/api/v1/orders", orderRoutes);
app.use("/api/v1/nespresso-machines", nespressopMachineRoutes);
app.use("/api/v1/nespresso-capsules", nespressopCapsuleRoutes);
app.use("/api/v1/nespresso-accessories", nespressopAccessoryRoutes);
app.use("/api/v1/nespresso-page", nespressopageRoutes);
app.use("/api/v1/kiswahili-page", kiswahiliPageRoutes);
app.use("/api/v1/gallery", galleryPageRoutes);
app.use("/api/v1/gallery-category", galleryCategoryRoutes);
app.use("/api/v1/photos", photoRoutes);

app.use(notFound);
app.use(errorHandler);

// Local dev only
if (process.env.NODE_ENV !== "production") {
  const port = process.env.PORT || 3000;
  app.listen(port, () => console.log(`Server running on port ${port}`));
}

// Vercel serverless handler
module.exports = app;