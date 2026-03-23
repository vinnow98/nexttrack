const express = require("express");
const cors = require("cors");
require("dotenv").config();

const genresRoute = require("./routes/genres");
const recommendRoute = require("./routes/recommend");
const saveRoute = require("./routes/save");
const searchSongsRoute = require("./routes/searchSongs");
const savedRoute = require("./routes/saved");
// const deleteSavedRoute = require("./routes/deleteSaved");

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/genres", genresRoute);
app.use("/api/recommend", recommendRoute);
app.use("/api/save", saveRoute);
app.use("/api/search", searchSongsRoute);
app.use("/api/saved", savedRoute);
// app.use("/api/delete", deleteSavedRoute);

const PORT = process.env.PORT || 3001;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
