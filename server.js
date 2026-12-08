const express = require("express");
const path = require("path");
const fs = require("fs");
const multer = require("multer");

const app = express();
const PORT = process.env.PORT || 3000;
const ROOT = __dirname;
const DATA_DIR = path.join(ROOT, "data");
const UPLOAD_DIR = path.join(ROOT, "uploads");
const PLACES_FILE = path.join(DATA_DIR, "places.json");
const REPORTS_FILE = path.join(DATA_DIR, "reports.json");

for (const dir of [DATA_DIR, UPLOAD_DIR]) {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}
if (!fs.existsSync(REPORTS_FILE)) fs.writeFileSync(REPORTS_FILE, "[]", "utf8");

app.use(express.json({ limit: "1mb" }));
app.use(express.static(path.join(ROOT, "public")));
app.use("/uploads", express.static(UPLOAD_DIR));

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOAD_DIR),
  filename: (_req, file, cb) => {
    const safeExt = path.extname(file.originalname).toLowerCase().replace(/[^.a-z0-9]/g, "");
    cb(null, `${Date.now()}-${Math.round(Math.random() * 1e9)}${safeExt}`);
  }
});
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype.startsWith("image/")) return cb(null, true);
    cb(new Error("Only image files are allowed."));
  }
});

function readJson(file, fallback) {
  try { return JSON.parse(fs.readFileSync(file, "utf8")); }
  catch { return fallback; }
}
function writeJson(file, value) {
  fs.writeFileSync(file, JSON.stringify(value, null, 2), "utf8");
}

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", message: "Accessibility API is running" });
});

app.get("/api/places", (_req, res) => {
  const places = readJson(PLACES_FILE, []);
  res.json(places);
});

app.get("/api/reports", (_req, res) => {
  const reports = readJson(REPORTS_FILE, []);
  res.json(reports.map(({ id, placeName, category, description, createdAt, imageUrl }) =>
    ({ id, placeName, category, description, createdAt, imageUrl })));
});

app.post("/api/reports", upload.single("photo"), (req, res) => {
  const { placeName, category, description } = req.body;
  if (!placeName || !category || !description) {
    return res.status(400).json({ error: "Place name, category and description are required." });
  }

  const reports = readJson(REPORTS_FILE, []);
  const report = {
    id: Date.now().toString(),
    placeName: String(placeName).trim().slice(0, 100),
    category: String(category).trim().slice(0, 60),
    description: String(description).trim().slice(0, 1000),
    imageUrl: req.file ? `/uploads/${req.file.filename}` : null,
    createdAt: new Date().toISOString()
  };
  reports.unshift(report);
  writeJson(REPORTS_FILE, reports);
  res.status(201).json({ message: "Report submitted successfully.", report });
});

app.use((err, _req, res, _next) => {
  const status = err instanceof multer.MulterError ? 400 : 400;
  res.status(status).json({ error: err.message || "Something went wrong." });
});

app.get("*", (_req, res) => {
  res.sendFile(path.join(ROOT, "public", "index.html"));
});

app.listen(PORT, () => {
  console.log(`Smart Accessibility Mapping System running at http://localhost:${PORT}`);
});