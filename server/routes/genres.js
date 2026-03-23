const express = require("express");
const fs = require("fs");
const path = require("path");

const router = express.Router();

router.get("/", (req, res) => {
  try {
    const songsPath = path.join(__dirname, "../data/songs.json");
    const songs = JSON.parse(fs.readFileSync(songsPath, "utf8"));

    const genres = [...new Set(songs.map((song) => song.track_genre))]
      .filter(Boolean)
      .sort();

    res.json(genres);
  } catch (error) {
    console.error("Error reading genres:", error);
    res.status(500).json({ error: "Failed to load genres" });
  }
});

module.exports = router;
