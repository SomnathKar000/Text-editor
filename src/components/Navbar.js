import React, { useState } from "react";
import PropTypes from "prop-types";
import { NavLink } from "react-router-dom";
import { CloseIcon, LogoIcon, MenuIcon, MoonIcon, SunIcon } from "./Icons";

export default function Navbar({
  title = "TextUtils",
  aboutText = "About",
  mode,
  handleOnChange,
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const isDark = mode === "dark";

  const closeMenu = () => setMenuOpen(false);
  const navLinkClass = ({ isActive }) =>
    `nav-link${isActive ? " nav-link--active" : ""}`;

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <div className="navbar-left">
          <NavLink
            className="navbar-brand"
            to="/"
            onClick={closeMenu}
            id="brand-link"
          >
            <span className="brand-mark">
              <LogoIcon size={15} />
            </span>
            <span>{title}</span>
          </NavLink>

          <nav aria-label="Primary navigation">
            <ul className="nav-links nav-links--desktop">
              <li>
                <NavLink className={navLinkClass} to="/" end id="nav-editor">
                  Editor
                </NavLink>
              </li>
              <li>
                <NavLink className={navLinkClass} to="/about" id="nav-about">
                  {aboutText}
                </NavLink>
              </li>
            </ul>
          </nav>
        </div>

        <div className="navbar-right">
          <button
            type="button"
            className="theme-toggle"
            id="theme-toggle"
            onClick={handleOnChange}
            aria-label={`Switch to ${isDark ? "light" : "dark"} mode`}
            aria-pressed={isDark}
          >
            {isDark ? <SunIcon size={15} /> : <MoonIcon size={15} />}
            <span className="theme-toggle-label">
              {isDark ? "Light" : "Dark"}
            </span>
          </button>

          <button
            type="button"
            className="mobile-menu-btn"
            id="mobile-menu-toggle"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
          >
            {menuOpen ? <CloseIcon size={18} /> : <MenuIcon size={18} />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav
          id="mobile-nav"
          aria-label="Mobile navigation"
          className="mobile-nav-drawer mobile-nav-drawer--open"
        >
          <ul className="nav-links">
            <li>
              <NavLink className={navLinkClass} to="/" end onClick={closeMenu}>
                Editor
              </NavLink>
            </li>
            <li>
              <NavLink className={navLinkClass} to="/about" onClick={closeMenu}>
                {aboutText}
              </NavLink>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}

Navbar.propTypes = {
  title: PropTypes.string,
  aboutText: PropTypes.string,
  mode: PropTypes.oneOf(["light", "dark"]).isRequired,
  handleOnChange: PropTypes.func.isRequired,
};
