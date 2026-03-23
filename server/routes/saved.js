const express = require("express");
const fs = require("fs");
const path = require("path");

const router = express.Router();
const savePath = path.join(__dirname, "../data/savedSongs.json");

router.get("/", (req, res) => {
  try {
    const savedSongs = JSON.parse(fs.readFileSync(savePath, "utf8"));
    res.json(savedSongs);
  } catch (error) {
    console.error("Error reading saved songs:", error);
    res
      .status(500)
      .json({ success: false, error: "Failed to load saved songs" });
  }
});

router.delete("/", (req, res) => {
  try {
    const { id } = req.body;

    console.log("DELETE id:", id);

    if (!id) {
      return res.status(400).json({ success: false, error: "Missing id" });
    }

    const savedSongs = JSON.parse(fs.readFileSync(savePath, "utf8"));
    const updatedSongs = savedSongs.filter((song) => song.id !== id);

    fs.writeFileSync(savePath, JSON.stringify(updatedSongs, null, 2), "utf8");

    res.json({ success: true });
  } catch (error) {
    console.error("Error deleting saved song:", error);
    res.status(500).json({ success: false, error: "Failed to delete song" });
  }
});

module.exports = router;
