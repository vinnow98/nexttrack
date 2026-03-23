const express = require("express");
const { getRecommendations } = require("../utils/recommender");

const router = express.Router();

router.post("/", async (req, res) => {
  try {
    const { genres, songs, metadata } = req.body;

    const result = await getRecommendations({
      genres,
      songs,
      metadata,
    });

    res.json(result);
  } catch (error) {
    console.error("Recommendation error:", error);
    res.status(500).json({ error: "Failed to generate recommendations" });
  }
});

module.exports = router;
