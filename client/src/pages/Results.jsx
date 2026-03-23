import { useLocation, useNavigate } from "react-router-dom";
import { useState } from "react";
import "../App.css";

function Results() {
  const location = useLocation();
  const navigate = useNavigate();

  const initialRecommendations = location.state?.recommendations || [];
  const initialMetadata = location.state?.metadata || {
    energy: 0,
    danceability: 0,
    valence: 0,
    acousticness: 0,
    tempo: 0,
  };

  const selectedGenres = location.state?.genres || [];
  const selectedSongs = location.state?.songs || [];

  const [recommendations, setRecommendations] = useState(
    initialRecommendations,
  );
  const [metadata, setMetadata] = useState(initialMetadata);

  const topSong = recommendations[0];
  console.log("TOP SONG:", topSong);
  const otherSongs = recommendations.slice(1);
function getPopularityLabel(score) {
  if (score >= 90) return `extremely popular 🔥! (score: ${score})`;
  if (score >= 70) return `very popular! (score: ${score})`;
  if (score >= 50) return `popular! (score: ${score})`;
  if (score >= 30) return `moderately popular! (score: ${score})`;
  if (score >= 10) return `not so popular! (score: ${score})`;
  return `not popular! (score: ${score})`;
}

  const handleSliderChange = (key, value) => {
    setMetadata((prev) => ({
      ...prev,
      [key]: Number(value),
    }));
  };

  const handleRestart = () => {
    navigate("/input");
  };

  const handleSaveSong = async () => {
    if (!topSong) return;

    try {
      await fetch("http://localhost:3001/api/save", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(topSong),
      });
    } catch (error) {
      console.error("Failed to save song:", error);
    }
  };

  const handleRecalculate = async () => {
    try {
      const response = await fetch("http://localhost:3001/api/recommend", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          genres: selectedGenres,
          songs: selectedSongs,
          metadata,
        }),
      });

      const data = await response.json();

      setRecommendations(data.recommendations || []);
      setMetadata(data.metadata || metadata);
    } catch (error) {
      console.error("Failed to recalculate:", error);
    }
  };

  if (!topSong) {
    return (
      <div className="results-page">
        <div className="results-wrapper">
          <h1 className="page-title">Recommended song</h1>
          <div className="empty-results-card">
            <p>No recommendations found yet.</p>
            <button
              className="action-button primary-button"
              onClick={() => navigate("/input")}
            >
              Go back
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="results-page">
      <div className="results-wrapper">
        <h1 className="page-title">Recommended song</h1>
        <p className="page-subtitle">
          Based on your selected genres and songs.
        </p>

        <div className="results-top">
          <div className="top-song-card">
            {topSong.thumbnail && (
              <img
                src={topSong.thumbnail}
                alt={topSong.title}
                className="top-song-thumbnail"
              />
            )}

            <div className="top-song-content">
              <div className="top-badge">Top Recommendation</div>
              <h2 className="top-song-title">{topSong.title}</h2>
              <p className="top-song-artist">{topSong.artist}</p>

              <div className="popularity-badge">
                Your song is {getPopularityLabel(topSong.popularity)}
              </div>

              {topSong.youtubeUrl ? (
                <a
                  href={topSong.youtubeUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="youtube-link main-link"
                >
                  Open on YouTube
                </a>
              ) : (
                <p className="missing-link-text">No YouTube link found</p>
              )}
            </div>
          </div>
          <div className="sliders-card">
            <h3>Average music metadata</h3>

            {["energy", "danceability", "valence", "acousticness", "tempo"].map(
              (key) => {
                const displayValue =
                  key === "tempo"
                    ? Math.round((metadata[key] / 250) * 100)
                    : Math.round(metadata[key] * 100);

                return (
                  <div key={key} className="slider-group">
                    <div className="slider-label-row">
                      <label>{key}</label>
                      <span>{displayValue}</span>
                    </div>

                    <input
                      type="range"
                      min="0"
                      max="100"
                      step="1"
                      value={displayValue}
                      onChange={(e) => {
                        const val = Number(e.target.value);

                        handleSliderChange(
                          key,
                          key === "tempo" ? (val / 100) * 250 : val / 100,
                        );
                      }}
                    />
                  </div>
                );
              },
            )}
          </div>

          <div className="results-actions">
            <button
              className="action-button secondary-button"
              onClick={handleRestart}
            >
              Restart
            </button>
            <button
              className="action-button secondary-button"
              onClick={handleSaveSong}
            >
              Save song
            </button>
            <button
              className="action-button primary-button"
              onClick={handleRecalculate}
            >
              Recalculate
            </button>
          </div>

          <div className="other-songs-card">
            <h3>Other recommendations</h3>
            <div className="other-songs-list">
              {otherSongs.map((song) =>
                song.youtubeUrl ? (
                  <a
                    key={song.id}
                    href={song.youtubeUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="other-song-link"
                  >
                    <span>{song.title}</span>
                    <small>{song.artist}</small>
                  </a>
                ) : (
                  <div key={song.id} className="other-song-link">
                    <span>{song.title}</span>
                    <small>{song.artist}</small>
                  </div>
                ),
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Results;
