"use client"

import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAppContext } from "../context/AppContext";
import { getUserFavorites } from "../services/api";
import FavoriteProviderCard from "../components/FavoriteProviderCard";
import LoadingSpinner from "../components/LoadingSpinner";
import ErrorMessage from "../components/ErrorMessage";
import { motion, AnimatePresence } from "framer-motion";
import { FiHeart, FiTrash2, FiUser, FiArrowRight, FiStar } from "react-icons/fi";
import "./FavoritesPage.css";

function FavoritesPage() {
  const { state, dispatch } = useAppContext();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showConfirmation, setShowConfirmation] = useState(false);

  useEffect(() => {
    if (state.user) {
      fetchFavorites();
    } else {
      setLoading(false);
    }
  }, [state.user]);

  const fetchFavorites = async () => {
    try {
      setLoading(true);
      setError(null);
      const favorites = await getUserFavorites(state.user.user_id);
      dispatch({ type: "SET_FAVORITES", payload: favorites });
    } catch (err) {
      setError("Failed to load your favorites. Please try again.");
      console.error("Error fetching favorites:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleClearAll = () => {
    setShowConfirmation(true);
  };

  const confirmClearAll = () => {
    dispatch({ type: "SET_FAVORITES", payload: [] });
    setShowConfirmation(false);
  };

  const cancelClearAll = () => {
    setShowConfirmation(false);
  };

  if (loading) {
    return (
      <div className="loading-container">
        <LoadingSpinner size="large" />
        <p>Loading your favorites...</p>
      </div>
    );
  }

  if (!state.user) {
    return (
      <div className="favorites-container">
        <div className="empty-favorites">
          <div className="empty-icon-container">
            <FiUser className="empty-icon" />
          </div>
          <h2 className="empty-title">Please Log In</h2>
          <p className="empty-message">
            You need to be logged in to view your favorite providers.
          </p>
          <Link to="/login" className="browse-button">
            Go to Login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="favorites-container">
      <AnimatePresence>
        {showConfirmation && (
          <motion.div 
            className="confirmation-modal"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.2 }}
          >
            <div className="modal-content">
              <h3>Clear All Favorites?</h3>
              <p>Are you sure you want to remove all of your favorites? This action cannot be undone.</p>
              <div className="modal-buttons">
                <button className="cancel-button" onClick={cancelClearAll}>
                  Cancel
                </button>
                <button className="confirm-button" onClick={confirmClearAll}>
                  Yes, Clear All
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="favorites-header">
        <div className="header-content">
          <h1 className="favorites-title">Your Favorite Professionals</h1>
          <p className="favorites-subtitle">
            These are the service providers you've saved for future reference
          </p>
        </div>
        
        {state.favorites.length > 0 && (
          <motion.button 
            onClick={handleClearAll} 
            className="clear-all-button"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <FiTrash2 className="clear-icon" />
            Clear All
          </motion.button>
        )}
      </div>

      {error && (
        <div className="error-container">
          <ErrorMessage message={error} onRetry={fetchFavorites} />
        </div>
      )}

      {!error && state.favorites.length === 0 && (
        <motion.div 
          className="empty-favorites"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="empty-icon-container">
            <FiHeart className="empty-icon" />
          </div>
          <h2 className="empty-title">Your Favorites List is Empty</h2>
          <p className="empty-message">
            Start exploring our service providers and save your favorites to see them here.
          </p>
          <Link to="/providers" className="browse-button">
            <span>Browse Providers</span>
            <FiArrowRight className="arrow-icon" />
          </Link>
        </motion.div>
      )}

      {!error && state.favorites.length > 0 && (
        <div className="favorites-grid">
          {state.favorites.map((favorite) => (
            <FavoriteProviderCard key={favorite.id} favorite={favorite} />
          ))}
        </div>
      )}
      
      {state.favorites.length > 0 && (
        <div className="stats-container">
          <div className="stat-card">
            <FiStar className="stat-icon" />
            <div className="stat-content">
              <span className="stat-value">{state.favorites.length}</span>
              <span className="stat-label">Saved Professionals</span>
            </div>
          </div>
          <div className="stat-card">
            <FiHeart className="stat-icon" />
            <div className="stat-content">
              <span className="stat-value">4.8</span>
              <span className="stat-label">Average Rating</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default FavoritesPage;