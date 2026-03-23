import { useNavigate } from "react-router-dom";
import { useState } from "react";
import "../App.css";

function Home() {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="home-container">
      <button className="icon-button" onClick={() => setMenuOpen(!menuOpen)}>
        ☰
      </button>

      <button className="icon-button settings-button">⚙</button>

      {menuOpen && (
        <>
          <div className="menu-overlay" onClick={() => setMenuOpen(false)} />
          <div className="side-menu">
            <h3 className="side-menu-title">Menu</h3>

            <button
              className="side-menu-button"
              onClick={() => {
                setMenuOpen(false);
                navigate("/saved");
              }}
            >
              Saved Songs
            </button>
          </div>
        </>
      )}

      <div className="home-content">
        <h1 className="app-title">nexttrack</h1>
        <button className="start-button" onClick={() => navigate("/input")}>
          Start
        </button>
      </div>
    </div>
  );
}

export default Home;
