const fetch = require("node-fetch");

async function searchYouTube(query) {
  const apiKey = process.env.YOUTUBE_API_KEY;

  const url = `https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&maxResults=1&q=${encodeURIComponent(query)}&key=${apiKey}`;

  const response = await fetch(url);
  const data = await response.json();

  if (!data.items || data.items.length === 0) {
    return {
      youtubeUrl: "",
      thumbnail: "",
    };
  }

  const video = data.items[0];
const videoId = video?.id?.videoId || "";


  return {
    youtubeUrl: videoId ? `https://www.youtube.com/watch?v=${videoId}` : "",
    thumbnail: video?.snippet?.thumbnails?.high?.url || video?.snippet?.thumbnails?.medium?.url || "",
  };
}

module.exports = { searchYouTube };
