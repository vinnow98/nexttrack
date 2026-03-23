import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../App.css";

function SavedSongs() {
  const navigate = useNavigate();
  const [savedSongs, setSavedSongs] = useState([]);

  const fetchSavedSongs = () => {
    fetch("http://localhost:3001/api/saved")
      .then((res) => res.json())
      .then((data) => setSavedSongs(data))
      .catch((err) => console.error("Failed to fetch saved songs:", err));
  };

  useEffect(() => {
    fetchSavedSongs();
  }, []);

const handleDelete = async (id) => {
  try {
    const response = await fetch("http://localhost:3001/api/saved", {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ id }),
    });

    const data = await response.json();
    console.log("Delete response:", data);

    if (!response.ok) {
      throw new Error(data.error || "Delete failed");
    }

    setSavedSongs((prev) => prev.filter((song) => song.id !== id));
  } catch (error) {
    console.error("Failed to delete song:", error);
  }
};

  return (
    <div className="saved-page">
      <div className="saved-wrapper">
        <div className="saved-header">
          <h1 className="page-title">Saved Songs</h1>
          <button
            className="action-button secondary-button"
            onClick={() => navigate("/")}
          >
            Back Home
          </button>
        </div>

        {savedSongs.length === 0 ? (
          <div className="empty-results-card">
            <p>No saved songs yet.</p>
          </div>
        ) : (
          <div className="saved-list">
            {savedSongs.map((song, index) => (
              <div
                key={`${song.id || song.title}-${index}`}
                className="saved-song-card"
              >
                <a
                  href={song.youtubeUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="saved-song-main"
                >
                  {song.thumbnail ? (
                    <img
                      src={song.thumbnail}
                      alt={song.title}
                      className="saved-song-thumbnail"
                    />
                  ) : (
                    <div className="saved-song-thumbnail placeholder-thumb" />
                  )}

                  <div className="saved-song-content">
                    <h3>{song.title}</h3>
                    <p>{song.artist}</p>
                    <span className="saved-song-link-text">
                      Open on YouTube
                    </span>
                  </div>
                </a>

                <button
                  className="delete-song-button"
                  onClick={() => handleDelete(song.id)}
                >
                  Delete
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default SavedSongs;
