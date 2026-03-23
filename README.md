# 🎵 nexttrack

A music recommendation web app that suggests songs based on your favorite genres and tracks, with interactive controls to fine-tune results.

---

## Features

* Select genres and input 3 songs
* Smart recommendations using cosine similarity
* Interactive sliders (energy, danceability, valence, acousticness, tempo)
* YouTube integration (thumbnails + links)
* Save songs to a local JSON database
* View and delete saved songs

---

## Project Structure

```
nexttrack/
  client/   # React frontend (Vite)
  server/   # Node.js backend (Express)
```

---

## Setup Instructions

### 1. Clone the repository

```
git clone <your-repo-url>
cd nexttrack
```

---

### 2. Install dependencies

#### Client

```
cd client
npm install
```

#### Server

```
cd ../server
npm install
```

---

### 3. Environment Variables (Server)

Create a `.env` file inside the `server/` folder:

```
PORT=3001
YOUTUBE_API_KEY=your_youtube_api_key_here
```

---

## Running the App

### Start the backend (server)

```
cd server
npm run dev
```

Runs on:

```
http://localhost:3001
```

---

### Start the frontend (client)

Open a new terminal:

```
cd client
npm run dev
```

Runs on:

```
http://localhost:5173
```

---

## How it works

1. User selects genres + inputs songs
2. Backend calculates similarity using song metadata
3. Top recommendations are returned
4. YouTube API fetches:

   * video link
   * thumbnail
5. User can:

   * adjust sliders → recalculate
   * save songs
   * view saved songs via menu

---

## Tech Stack

* Frontend: React (Vite)
* Backend: Node.js + Express
* Data: Local JSON (`songs.json`, `savedSongs.json`)
* API: YouTube Data API v3

---

## Notes

* YouTube API has quota limits (search = expensive)
* Make sure your API key is valid and enabled
* Restart server after changing `.env`

---

## Future Improvements

* Cache YouTube results (reduce API usage)
* Better slider weighting system
* User accounts & persistent storage
* Playlist export (Spotify / YouTube)

---

## Author

Built by Evin Woon
