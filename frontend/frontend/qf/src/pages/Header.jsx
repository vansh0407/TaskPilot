import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import './Header.css';

const Header = () => {
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState('Mumbai, India');
  const [scrolled, setScrolled] = useState(false);

  const navItems = [
    { path: "/", label: "Home" },
    { path: "/providers", label: "Providers" },
    { path: "/favorites", label: "Favorites" },
    { path: "/bookings", label: "Bookings" },
    { path: "/recommendations", label: "Recommendations" },
    { path: "/profile", label: "Profile" },
  ];

  const toggleMenu = () => setIsOpen(!isOpen);
  const toggleModal = () => setIsModalOpen(!isModalOpen);

  // Scroll detection for header styling
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 10) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleCurrentLocation = () => {
    setSelectedLocation('Using current location');
    setTimeout(() => {
      setSelectedLocation('Mumbai, India');
      setIsModalOpen(false);
    }, 1500);
  };

  return (
    <motion.header
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ type: 'spring', stiffness: 120, damping: 20 }}
      className={`header ${scrolled ? 'scrolled' : ''}`}
    >
      <div className="header-container">
        <Link to="/" className="logo">
          <span className="logo-icon">🔧</span>
          <span>ServiceHub</span>
        </Link>
        
        <button className="hamburger" onClick={toggleMenu}>
          <span className={`hamburger-icon ${isOpen ? 'open' : ''}`}>
            <span></span>
            <span></span>
            <span></span>
          </span>
        </button>
        
        <nav className={`nav ${isOpen ? 'open' : ''}`}>
          {navItems.map((item) => (
            <motion.div
              key={item.path}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <Link
                to={item.path}
                className={`nav-item ${location.pathname === item.path ? 'active' : ''}`}
                onClick={() => setIsOpen(false)}
              >
                {item.label}
              </Link>
            </motion.div>
          ))}
          
          <div className="header-icons mobile">
            <div
              className="location-textbox"
              onClick={toggleModal}
              role="button"
              aria-label="Open location selector"
            >
              📍 {selectedLocation}
            </div>
            <Link to="/profile" className="profile-icon" onClick={() => setIsOpen(false)}>
              👤
            </Link>
          </div>
        </nav>
        
        <div className="header-icons desktop">
          <div
            className="location-textbox"
            onClick={toggleModal}
            role="button"
            aria-label="Open location selector"
          >
            📍 {selectedLocation}
          </div>
          <Link to="/profile" className="profile-icon">
            👤
          </Link>
        </div>
        
        <AnimatePresence>
          {isModalOpen && (
            <motion.div
              className="location-modal"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              transition={{ duration: 0.3 }}
            >
              <div className="modal-content">
                <button className="modal-close" onClick={toggleModal}>
                  ×
                </button>
                <h3>Select Your Location</h3>
                <input
                  type="text"
                  placeholder="Search for a location"
                  className="location-input"
                />
                <div className="modal-buttons">
                  <button className="current-location-btn" onClick={handleCurrentLocation}>
                    Use Current Location
                  </button>
                  <button className="cancel-btn" onClick={toggleModal}>
                    Cancel
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.header>
  );
};

export default Header;