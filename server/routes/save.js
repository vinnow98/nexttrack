const express = require("express");
const fs = require("fs");
const path = require("path");

const router = express.Router();

router.post("/", (req, res) => {
  try {
    const newSong = req.body;
    const savePath = path.join(__dirname, "../data/savedSongs.json");

    const existing = JSON.parse(fs.readFileSync(savePath, "utf8"));
    existing.push(newSong);

    fs.writeFileSync(savePath, JSON.stringify(existing, null, 2), "utf8");

    res.json({ success: true, message: "Song saved successfully" });
  } catch (error) {
    console.error("Error saving song:", error);
    res.status(500).json({ success: false, error: "Failed to save song" });
  }
});

module.exports = router;
