

import React, { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { FaUser, FaHeart, FaShoppingCart, FaBars, FaTimes } from "react-icons/fa";

import { useCart } from "../context/CartContext";
import "./Header.css";

function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [theme, setTheme] = useState(() => {
    if (typeof window === 'undefined') return 'dark';
    return window.localStorage.getItem('theme') || 'dark';
  });
  const [scrolled, setScrolled] = useState(false);

  const location = useLocation();
  const { cartItems, wishlistItems } = useCart();

  const cartCount = cartItems.length;
  const wishlistCount = wishlistItems.length;

  const toggleTheme = () => {
    setTheme((prevTheme) => (prevTheme === 'dark' ? 'light' : 'dark'));
  };

  useEffect(() => {
    const isLight = theme === 'light';
    document.documentElement.classList.toggle('light-mode', isLight);
    window.localStorage.setItem('theme', theme);
  }, [theme]);

  // scroll effect
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header className={`header ${scrolled ? "scrolled" : ""}`}>
      <div className="header-container">

        {/* LOGO */}
        <Link to="/" className="logo">
          <span className="logo-main">Style</span>
          <span className="logo-sub">Santurey</span>
        </Link>

        {/* NAV */}
        <nav className={`nav-menu ${menuOpen ? "active" : ""}`}>

          <Link className={`nav-link ${location.pathname === "/" ? "active" : ""}`} to="/">
            Home
          </Link>

          <Link className={`nav-link ${location.pathname === "/products" ? "active" : ""}`} to="/products">
            Shop
          </Link>

          <Link className={`nav-link ${location.pathname === "/contact" ? "active" : ""}`} to="/contact">
            Contact
          </Link>

          <Link className={`nav-link ${location.pathname === "/ai-designer" ? "active" : ""}`} to="/ai-designer">
            AI Designer
          </Link>

          <div className="icon-group">
            <Link to="/wishlist" className="icon-badge nav-icon">
              <FaHeart />
              {wishlistCount > 0 && <span className="badge pulse">{wishlistCount}</span>}
            </Link>

            <Link to="/cart" className="icon-badge nav-icon">
              <FaShoppingCart />
              {cartCount > 0 && <span className="badge pulse">{cartCount}</span>}
            </Link>

            <Link to="/account" className="icon-badge account-icon">
              <FaUser />
            </Link>
          </div>

          {/* THEME */}
          <button className="btn-glow" onClick={toggleTheme}>
            {theme === "dark" ? "Light Mode" : "Dark Mode"}
          </button>

        </nav>

        {/* MOBILE */}
        <button className="menu-toggle" onClick={() => setMenuOpen(!menuOpen)}>
          {menuOpen ? <FaTimes /> : <FaBars />}
        </button>

      </div>
    </header>
  );
}

export default Header;