const express = require("express");
const fs = require("fs");
const path = require("path");

const router = express.Router();

router.delete("/", (req, res) => {
  try {
    const { id } = req.body;

    if (!id) {
      return res.status(400).json({ success: false, error: "Missing id" });
    }

    const savePath = path.join(__dirname, "../data/savedSongs.json");
    const savedSongs = JSON.parse(fs.readFileSync(savePath, "utf8"));

    const updatedSongs = savedSongs.filter((song) => song.id !== id);

    fs.writeFileSync(savePath, JSON.stringify(updatedSongs, null, 2), "utf8");

    res.json({ success: true });
  } catch (error) {
    console.error("Error deleting song:", error);
    res.status(500).json({ success: false, error: "Failed to delete song" });
  }
});

module.exports = router;
