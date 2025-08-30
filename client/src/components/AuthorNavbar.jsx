import React, { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { FiMenu, FiX } from "react-icons/fi";
import api from "../api/api";

const AuthorNavbar = () => {
  const [showLogout, setShowLogout] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();
  const { logout } = useAuth(); // ✅ context se logout

  const handleLogout = async () => {
    try {
      await api.post("/auth/logout");
      logout(); // ✅ context logout
      navigate("/login");
    } catch (err) {
      console.error("Logout failed", err);
    }
  };

  return (
    <nav className="bg-primary px-6 py-3">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        {/* Left */}
        <div className="flex items-center space-x-10">
          <NavLink to="/">
            <h1 className="text-white text-2xl font-[pacifico]">BlogSpace</h1>
          </NavLink>
          <ul className="hidden md:flex space-x-8 text-white text-sm font-medium">
            {["Dashboard", "Posts", "Categories", "Analytics"].map((item) => (
              <li key={item} className="hover:text-green-300 cursor-pointer">
                {item}
              </li>
            ))}
          </ul>
        </div>

        {/* Right */}
        <div className="flex items-center space-x-4">
          <NavLink to="/create-post">
            <button className="hidden md:flex bg-secondary text-primary rounded px-5 py-2 hover:bg-green-400 transition">
              <img
                src="assets/icons/add-vector.png"
                className="object-contain mr-2"
                alt=""
              />
              <span> New Post</span>
            </button>
          </NavLink>
          <div className="relative inline-block">
            <div
              className="p-3 bg-secondary rounded-full cursor-pointer"
              onClick={() => setShowLogout(!showLogout)}
            >
              <img
                src="/assets/icons/users-vector.png"
                className="filter invert"
                alt="User Icon"
              />
            </div>

            {showLogout && (
              <div
                onClick={handleLogout}
                className="absolute top-full mt-2 left-1/2 -translate-x-1/2 text-sm bg-white text-black px-5 py-3 rounded shadow cursor-pointer"
              >
                Logout
              </div>
            )}
          </div>
          {/* Mobile menu toggle */}
          <div className="lg:hidden flex">
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="text-white focus:outline-none"
            >
              {menuOpen ? <FiX size={24} /> : <FiMenu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {menuOpen && (
        <ul className="md:hidden mt-4 space-y-2 text-white text-sm font-medium">
          {["Dashboard", "Posts", "Categories", "Analytics"].map((item) => (
            <li key={item} className="hover:text-green-300 cursor-pointer">
              {item}
            </li>
          ))}
          <li>
            <NavLink to="/create-post">
              <button className="w-full mt-2 flex justify-center bg-green-300 text-primary rounded-full px-4 py-2 hover:bg-green-400 transition">
                <img
                  src="assets/icons/add-vector.png"
                  className="object-contain mr-2"
                  alt=""
                />
                New Post
              </button>
            </NavLink>
          </li>
        </ul>
      )}
    </nav>
  );
};

export default AuthorNavbar;
