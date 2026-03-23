const express = require("express");
const fs = require("fs");
const path = require("path");

const router = express.Router();

router.get("/", (req, res) => {
  try {
    const query = req.query.q?.toLowerCase()?.trim();

    if (!query) {
      return res.json([]);
    }

    const songsPath = path.join(__dirname, "../data/songs.json");
    const songs = JSON.parse(fs.readFileSync(songsPath, "utf8"));

    const results = songs
      .filter((song) => {
        const trackName = (song.track_name || "").toLowerCase();
        const artistName = (
          song.artist_name ||
          song.artists ||
          ""
        ).toLowerCase();

        return trackName.includes(query) || artistName.includes(query);
      })
      .slice(0, 8);

    res.json(results);
  } catch (error) {
    console.error("Search route error:", error);
    res.status(500).json({ error: "Failed to search songs" });
  }
});

module.exports = router;
