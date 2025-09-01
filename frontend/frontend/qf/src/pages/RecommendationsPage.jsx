"use client"

import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useAppContext } from "../context/AppContext";
import { getRecommendations, getUserFavorites } from "../services/api";
import RecommendationCard from "../components/RecommendationCard";
import LoadingSpinner from "../components/LoadingSpinner";
import ErrorMessage from "../components/ErrorMessage";
import "./RecommendationsPage.css";
import RecommendedPriceCheck from '../components/RecommendedPriceCheck';


function RecommendationsPage() {
  const { state, dispatch } = useAppContext();
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [selectedService, setSelectedService] = useState("");

  useEffect(() => {
    if (state.user && state.favorites === null) {
      const fetchFavs = async () => {
        try {
          const favs = await getUserFavorites(state.user.user_id);
          dispatch({ type: 'SET_FAVORITES', payload: favs });
        } catch (err) {
          console.error("Failed to fetch favorites:", err);
          dispatch({ type: 'SET_FAVORITES', payload: [] });
        }
      };
      fetchFavs();
    }
  }, [state.user, state.favorites, dispatch]);

  useEffect(() => {
    if (state.user && state.favorites !== null) {
      const initialService = state.user.preferred_service_type || "";
      setSelectedService(initialService);
      fetchRecommendations(initialService);
    }
  }, [state.user, state.favorites]);

  const fetchRecommendations = async (serviceType = "") => {
    if (!state.user) return; 

    try {
      setLoading(true);
      setError(null);
      const recommendedProviders = await getRecommendations(state.user.user_id, serviceType);
      if (!recommendedProviders || recommendedProviders.error) {
        throw new Error(recommendedProviders?.error || "No recommendations available");
      }
      
      const providersWithReasons = recommendedProviders.map((provider) => {
        let reason = "Popular in your area";
        if (state.user.preferred_service_type === provider.service_type) {
          reason = "Matches your preferred service type";
        } else if (provider.rating >= 4.5) {
          reason = "Highly rated provider";
        } else if (state.favorites.some((fav) => fav.provider.service_type === provider.service_type)) {
          reason = "Similar to your other favorites";
        }
        return { ...provider, reason };
      });

      setRecommendations(providersWithReasons);
    } catch (err) {
      setError(err.message || "Failed to load recommendations. Please check if the backend server is running.");
      console.error("Error fetching recommendations:", err);
    } finally {
      setLoading(false);
    }
  };
  
  // If there is no user, show a login prompt
  if (!state.user) {
    return (
      <div className="recommendations-container">
        <div className="empty-recommendations">
          <h2 className="empty-title">Please Log In</h2>
          <p className="empty-message">You need to be logged in to get personalized recommendations.</p>
          <div className="empty-actions">
            <Link to="/login" className="browse-button">Go to Login</Link>
          </div>
        </div>
      </div>
    );
  }

  // Show loading while favorites are being fetched
  if (state.favorites === null) {
    return (
      <div className="loading-container">
        <LoadingSpinner size="large" />
      </div>
    );
  }

  return (
    <div className="recommendations-container">
      <div className="recommendations-header">
        <h1 className="recommendations-title">Providers Recommended For You</h1>
        <p className="recommendations-subtitle">
          Based on your preferences and activity, here are a few professionals we think you'll like.
        </p>
      </div>
      
      {!loading && !error && state.user && (
          <div className="price-check-section">
              <RecommendedPriceCheck 
                serviceName={state.user.preferred_service_type || "Plumbing"} 
                city={state.user.city || "your city"}
              />
          </div>
      )}
      
      {loading && <div className="loading-container"><LoadingSpinner size="large" /></div>}
      
      {error && <ErrorMessage message={error} onRetry={() => fetchRecommendations(selectedService)} />}
      
      {!loading && !error && recommendations.length === 0 && (
        <div className="empty-recommendations">
          <h2 className="empty-title">No recommendations yet</h2>
          <p className="empty-message">
            Complete your profile and add some favorites to get personalized recommendations.
          </p>
          <div className="empty-actions">
            <Link to="/profile" className="profile-link">Update Profile</Link>
            <Link to="/providers" className="browse-link">Browse Providers</Link>
          </div>
        </div>
      )}
      
      {!loading && !error && recommendations.length > 0 && (
        <div className="recommended-providers-section">
          <h2 className="section-heading">Your Top Recommended Providers</h2>
          <div className="recommendations-grid">
            <AnimatePresence>
              {recommendations.map((provider) => (
                <motion.div
                  key={provider.id}
                  layout
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8, transition: { duration: 0.2 } }}
                  transition={{ type: "spring", stiffness: 300, damping: 30 }}
                >
                  <RecommendationCard
                    provider={provider}
                    reason={provider.reason}
                  />
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>
      )}
    </div>
  );
}

export default RecommendationsPage;