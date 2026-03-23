
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "../App.css";

function Input() {
  const navigate = useNavigate();


  const [allGenres, setAllGenres] = useState([]);
  const [selectedGenres, setSelectedGenres] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");


  const [songs, setSongs] = useState(["", "", ""]);
  const [suggestions, setSuggestions] = useState([[], [], []]);


  useEffect(() => {
    fetch("http://localhost:3001/api/genres")
      .then((res) => res.json())
      .then((data) => setAllGenres(data))
      .catch((err) => console.error("Failed to fetch genres:", err));
  }, []);


  const filteredGenres = allGenres.filter((genre) =>
    genre.toLowerCase().includes(searchTerm.toLowerCase()),
  );

 
  const handleGenreChange = (genre) => {
    if (selectedGenres.includes(genre)) {
      setSelectedGenres(selectedGenres.filter((g) => g !== genre));
    } else {
      setSelectedGenres([...selectedGenres, genre]);
    }
  };

  const fetchSuggestions = async (index, value) => {
    if (!value) {
      const updated = [...suggestions];
      updated[index] = [];
      setSuggestions(updated);
      return;
    }

    try {
      const res = await fetch(
        `http://localhost:3001/api/search?q=${encodeURIComponent(value)}`,
      );
      const data = await res.json();

      const updated = [...suggestions];
      updated[index] = data;
      setSuggestions(updated);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSongChange = (index, value) => {
    const updatedSongs = [...songs];
    updatedSongs[index] = value;
    setSongs(updatedSongs);

    fetchSuggestions(index, value);
  };

  const handleSubmit = async () => {
    try {
      const response = await fetch("http://localhost:3001/api/recommend", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          genres: selectedGenres,
          songs,
        }),
      });

      const data = await response.json();

      navigate("/results", {
        state: {
          recommendations: data.recommendations,
          metadata: data.metadata,
          genres: selectedGenres,
          songs,
        },
      });
    } catch (error) {
      console.error("Failed to get recommendations:", error);
    }
  };

  return (
    <div className="input-page">
      <div className="input-wrapper">
        <h1 className="page-title">Tell us your taste</h1>
        <p className="page-subtitle">
          Pick your genres and enter 3 songs you like.
        </p>

        <div className="input-grid">
          <div className="input-card">
            <h2 className="section-title">Choose genres</h2>

            <input
              type="text"
              placeholder="Search genres..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="song-input"
            />

            <div className="selected-genres">
              {selectedGenres.map((genre) => (
                <span key={genre} className="genre-tag">
                  {genre}
                </span>
              ))}
            </div>

            <div className="genres-list">
              {filteredGenres.map((genre) => (
                <label key={genre} className="genre-option">
                  <input
                    type="checkbox"
                    checked={selectedGenres.includes(genre)}
                    onChange={() => handleGenreChange(genre)}
                  />
                  <span>{genre}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="input-card">
            <h2 className="section-title">Enter 3 songs</h2>

            {songs.map((song, index) => (
              <div key={index} className="song-input-group">
                <label>Song {index + 1}</label>

                <input
                  type="text"
                  value={song}
                  onChange={(e) => handleSongChange(index, e.target.value)}
                  placeholder="Search song..."
                  className="song-input"
                />

                {suggestions[index].length > 0 && (
                  <div className="suggestions-box">
                    {suggestions[index].map((s, i) => (
                      <div
                        key={i}
                        className="suggestion-item"
                        onClick={() => {
                          const updatedSongs = [...songs];
                          updatedSongs[index] =
                            `${s.track_name} - ${s.artists}`;
                          setSongs(updatedSongs);

                          const updatedSuggestions = [...suggestions];
                          updatedSuggestions[index] = [];
                          setSuggestions(updatedSuggestions);
                        }}
                      >
                        {s.track_name} - {s.artists}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}

            <button className="submit-button" onClick={handleSubmit}>
              Submit
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Input;
