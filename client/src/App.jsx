import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import Input from "./pages/Input";
import Results from "./pages/Results";
import SavedSongs from "./pages/SavedSongs";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/input" element={<Input />} />
        <Route path="/results" element={<Results />} />
        <Route path="/saved" element={<SavedSongs />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
