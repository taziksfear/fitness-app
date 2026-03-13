import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import { useTheme } from "../../contexts/ThemeContext";
import { FaBell, FaMoon, FaSun } from "react-icons/fa";
import TicketModal from "../Modals/TicketModal";

const Header = () => {
  const { user } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [showTicketModal, setShowTicketModal] = useState(false);
  const navigate = useNavigate();

  const handleAvatarClick = () => {
    navigate("/profile");
  };

  return (
    <>
      <header className="header">
        <div
          className="user"
          onClick={handleAvatarClick}
          style={{ cursor: "pointer" }}
        >
          <div className="avatar">{user?.name?.[0] || "U"}</div>
          <div className="name">Привет, {user?.name}!</div>
        </div>
        <div className="icons">
          <button onClick={toggleTheme} className="icon-btn">
            {theme === "light" ? <FaMoon /> : <FaSun />}
          </button>
          <button onClick={() => setShowTicketModal(true)} className="icon-btn">
            <FaBell />
          </button>
        </div>
      </header>

      {showTicketModal && (
        <TicketModal onClose={() => setShowTicketModal(false)} />
      )}
    </>
  );
};

export default Header;
