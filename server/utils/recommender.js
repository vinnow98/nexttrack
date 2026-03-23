const fs = require("fs");
const path = require("path");
const { searchYouTube } = require("./youtube");

const songsPath = path.join(__dirname, "../data/songs.json");
const songs = JSON.parse(fs.readFileSync(songsPath, "utf8"));

function normalizeTempo(value) {
  return Math.min(Number(value || 0) / 250, 1);
}

//Turns a song into a vector of numbers
function makeVector(song) {
  return [
    Number(song.energy || 0),
    Number(song.danceability || 0),
    Number(song.valence || 0),
    Number(song.acousticness || 0),
    normalizeTempo(song.tempo),
  ];
}

// Measures how similar two vectors are. 0 means that songs are not similar at all, 1 means they are identical.
function cosineSimilarity(a, b) {
  let dot = 0;
  let magA = 0;
  let magB = 0;

  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    magA += a[i] * a[i];
    magB += b[i] * b[i];
  }

  if (magA === 0 || magB === 0) return 0;
  return dot / (Math.sqrt(magA) * Math.sqrt(magB));
}

//Takes the user’s selected song titles and finds the matching song objects in the dataset.
function findSelectedSongs(songTitles) {
  return songTitles
    .map((inputTitle) => {
      const normalizedInput = (inputTitle || "").toLowerCase().trim();

      return songs.find((song) => {
        const trackName = (song.track_name || "").toLowerCase().trim();
        const artistName = (song.artists || "")
          .toLowerCase()
          .trim();

        const fullLabel = `${trackName} - ${artistName}`;
        return normalizedInput === trackName || normalizedInput === fullLabel;
      });
    })
    .filter(Boolean);
}

// Builds an average "song" from all songs the user selected.
function averageFeatureVector(selectedSongs) {
  return {
    energy:
      selectedSongs.reduce((sum, s) => sum + Number(s.energy || 0), 0) /
      selectedSongs.length,
    danceability:
      selectedSongs.reduce((sum, s) => sum + Number(s.danceability || 0), 0) /
      selectedSongs.length,
    valence:
      selectedSongs.reduce((sum, s) => sum + Number(s.valence || 0), 0) /
      selectedSongs.length,
    acousticness:
      selectedSongs.reduce((sum, s) => sum + Number(s.acousticness || 0), 0) /
      selectedSongs.length,
    tempo:
      selectedSongs.reduce((sum, s) => sum + Number(s.tempo || 0), 0) /
      selectedSongs.length,
  };
}

//withinTolerance() and matchesSliderWindow() checks whether two values are close enough. This is used for the recalculation, when the user reduces or increases the slider values, this function allows for some wiggle room so that we can find songs that are close to the slider values, rather than only songs that match the slider values exactly.
function withinTolerance(songValue, targetValue, tolerance) {
  return (
    Math.abs(Number(songValue || 0) - Number(targetValue || 0)) <= tolerance
  );
}


function matchesSliderWindow(song, sliderValues, tolerance) {
  return (
    withinTolerance(Number(song.energy || 0), sliderValues.energy, tolerance) &&
    withinTolerance(
      Number(song.danceability || 0),
      sliderValues.danceability,
      tolerance,
    ) &&
    withinTolerance(
      Number(song.valence || 0),
      sliderValues.valence,
      tolerance,
    ) &&
    withinTolerance(
      Number(song.acousticness || 0),
      sliderValues.acousticness,
      tolerance,
    ) &&
    withinTolerance(
      normalizeTempo(song.tempo),
      normalizeTempo(sliderValues.tempo),
      tolerance,
    )
  );
}

// filters songs by genre if genres were selected
// excludes songs the user already chose
// converts the target profile into a vector
// computes similarity score for every candidate song
// sorts from best match to worst match
function getRankedCandidates({ genres, matchedSongs, sliderValues }) {
  const normalizedGenres = (genres || []).map((g) => g.toLowerCase());

  const filteredSongs =
    normalizedGenres.length > 0
      ? songs.filter((song) =>
          normalizedGenres.includes((song.track_genre || "").toLowerCase()),
        )
      : songs;

  const selectedSet = new Set(
    matchedSongs.map((song) => `${song.track_name}||${song.artists}`),
  );


  const targetVector = makeVector(sliderValues);

  return filteredSongs
    .filter((song) => !selectedSet.has(`${song.track_name}||${song.artists}`))
    .map((song) => ({
      ...song,
      score: cosineSimilarity(targetVector, makeVector(song)),
    }))
    .sort((a, b) => b.score - a.score);
}

//This is used when the user has changed the sliders.
// Instead of simply taking the top 5 by cosine similarity, it tries to find songs that fit the slider values more strictly.
function pickRecalculatedSongs(candidates, sliderValues, count = 5) {
  const topPool = candidates.slice(0, 100);

  let picked = topPool.filter((song) =>
    matchesSliderWindow(song, sliderValues, 0.05),
  );

  if (picked.length < count) {
    picked = topPool.filter((song) =>
      matchesSliderWindow(song, sliderValues, 0.1),
    );
  }

  if (picked.length < count) {
    picked = topPool.filter((song) =>
      matchesSliderWindow(song, sliderValues, 0.15),
    );
  }

  if (picked.length < count) {
    picked = topPool;
  }

  return picked.slice(0, count);
}

//Takes the final recommended songs and call the YouTubeAPI to get information like the thumbnail and the link to the video.
async function attachYoutubeData(recommendations) {
  return Promise.all(
    recommendations.map(async (song) => {
      const youtube = await searchYouTube(
        `${song.track_name} ${song.artists} official audio`,
      );

      return {
        id: `${song.track_name}-${song.artists}`,
        title: song.track_name,
        artist: song.artists,
        genre: song.track_genre,
        youtubeUrl: youtube.youtubeUrl || "",
        thumbnail: youtube.thumbnail || "",
        popularity: song.popularity || 0,
        score: song.score,
      };
    }),
  );
}

async function getRecommendations({
  genres,
  songs: selectedSongTitles,
  metadata,
}) {
  const matchedSongs = findSelectedSongs(selectedSongTitles);

  if (matchedSongs.length === 0) {
    return {
      recommendations: [],
      metadata: {
        energy: 0,
        danceability: 0,
        valence: 0,
        acousticness: 0,
        tempo: 0,
      },
    };
  }

  const averageSong = averageFeatureVector(matchedSongs);
 
  let chosenSongs;

  if (metadata) {
    const rankedCandidates = getRankedCandidates({
      genres,
      matchedSongs,
      sliderValues: metadata,
    });

    chosenSongs = pickRecalculatedSongs(rankedCandidates, metadata, 5);
  } else {
    const rankedCandidates = getRankedCandidates({
      genres,
      matchedSongs,
      sliderValues: averageSong,
    });

    chosenSongs = rankedCandidates.slice(0, 5);
  }
  if (chosenSongs.length > 0) {
    const topSong = chosenSongs[0];

    console.log("Top Recommendation:");
    console.log({
      title: topSong.track_name,
      artist: topSong.artists,
      energy: topSong.energy,
      danceability: topSong.danceability,
      valence: topSong.valence,
      acousticness: topSong.acousticness,
      tempo: topSong.tempo,
      score: topSong.score,
    });
  }

  const recommendations = await attachYoutubeData(chosenSongs);

  return {
    recommendations,
    metadata: metadata || averageSong,
  };
}

module.exports = { getRecommendations };
