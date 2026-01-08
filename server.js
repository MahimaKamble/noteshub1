const express = require("express");
const multer = require("multer");
const cors = require("cors");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = 3000;

/* =========================
   MIDDLEWARE
========================= */
app.use(cors());
app.use(express.json());
app.use(express.static("public"));
app.use("/uploads", express.static("uploads"));

/* =========================
   CREATE UPLOAD FOLDERS
========================= */
if (!fs.existsSync("uploads")) fs.mkdirSync("uploads");
if (!fs.existsSync("uploads/pending")) fs.mkdirSync("uploads/pending");
if (!fs.existsSync("uploads/approved")) fs.mkdirSync("uploads/approved");

/* =========================
   MULTER CONFIG (FILE UPLOAD)
========================= */
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/pending");
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + "_" + file.originalname);
  }
});

const upload = multer({ storage });

/* =========================
   ROUTES
========================= */

// USER: UPLOAD FILE
app.post("/upload", upload.single("file"), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: "No file uploaded" });
  }

  res.json({
    message: "Uploaded successfully",
    fileName: req.file.filename
  });
});

// ADMIN: VIEW PENDING FILES
app.get("/pending", (req, res) => {
  const files = fs.readdirSync("uploads/pending");
  res.json(files);
});

// ADMIN: APPROVE FILE
app.post("/approve", (req, res) => {
  const { fileName } = req.body;

  const oldPath = path.join("uploads/pending", fileName);
  const newPath = path.join("uploads/approved", fileName);

  fs.rename(oldPath, newPath, err => {
    if (err) {
      return res.status(500).json({ error: "Approval failed" });
    }
    res.json({ message: "File approved" });
  });
});

// USER: VIEW APPROVED FILES
app.get("/approved", (req, res) => {
  const files = fs.readdirSync("uploads/approved");
  res.json(files);
});

/* =========================
   START SERVER
========================= */
app.listen(PORT, () => {
  console.log(`✅ Server running at http://localhost:${PORT}`);
});
