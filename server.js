const express = require("express");
const cors = require("cors");
const app = express();

app.use(cors());

// Maximum allowed size (100MB)
const MAX_SIZE = 100 * 1024 * 1024; // 100 MB in bytes

// Helper: parse size like "10MB" → bytes
function parseSize(input) {
  const units = { KB: 1024, MB: 1024 ** 2, GB: 1024 ** 3 };
  if (!input) return 1024; // default 1KB

  input = input.toUpperCase();
  const match = input.match(/^(\d+)(KB|MB|GB)?$/);

  if (!match) return parseInt(input); // fallback: raw bytes
  const value = parseInt(match[1]);
  const unit = match[2] || "B";
  return unit === "B" ? value : value * units[unit];
}

// Generate random ASCII text
function generateRandomText(size) {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789 .,!?;:-_()[]{}";
  let result = "";
  for (let i = 0; i < size; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

app.get("/generate", (req, res) => {
  const sizeInput = req.query.size || "1024"; // can be "10MB" or raw bytes
  const size = parseSize(sizeInput);
  const type = req.query.type || "bin";

  // Enforce maximum file size
  if (size > MAX_SIZE) {
    return res.status(400).send(`Error: Maximum file size is ${MAX_SIZE / (1024 * 1024)}MB`);
  }

  let data;
  if (type === "txt") {
    data = generateRandomText(size); // readable text
  } else {
    const buffer = Buffer.alloc(size, 0);
    for (let i = 0; i < size; i++) {
      buffer[i] = Math.floor(Math.random() * 256);
    }
    data = buffer;
  }

  const filename = `random_file.${type}`;

  res.setHeader("Content-Disposition", `attachment; filename=${filename}`);
  res.setHeader("Content-Type", type === "txt" ? "text/plain" : "application/octet-stream");
  res.send(data);
});

const PORT = 3000;
app.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`));
