// src/pages/ProviderDetailPage.jsx (Enhanced version)
import { useNavigate, useParams } from "react-router-dom";
import { useAppContext } from "../context/AppContext";
import { addFavorite, removeFavorite, getUserFavorites, getServiceProvider, getProviderAnalytics, getReviews, addReview, getProviderPortfolios } from "../services/api";
import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FiMapPin, FiPhone, FiClock, FiStar, FiDollarSign, FiCheckCircle, FiCalendar, FiUser, FiInfo, FiChevronLeft, FiHeart, FiShare2, FiMessageSquare, FiImage, FiAward, FiBriefcase, FiGlobe, FiShield } from "react-icons/fi";
import LoadingSpinner from "../components/LoadingSpinner";
import ErrorMessage from "../components/ErrorMessage";
import ProviderMap from "../components/ProviderMap";
import './ProviderDetailPage.css';

const ProviderDetailPage = () => {
  const { id } = useParams();
  const [provider, setProvider] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('details');
  const [showConfirmation, setShowConfirmation] = useState(false);

  const { state } = useAppContext();
  const userId = state.user?.user_id;
  const navigate = useNavigate();

  const [isFavorite, setIsFavorite] = useState(false);
  const [favoriteId, setFavoriteId] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [newReview, setNewReview] = useState({ rating: 5, comment: "" });
  const [portfolios, setPortfolios] = useState([]);

  useEffect(() => {
    const fetchProviderData = async () => {
      if (!id) return;
      try {
        setLoading(true);
        setError(null);

        const providerData = await getServiceProvider(id);
        setProvider(providerData);

        const reviewsData = await getReviews(id);
        setReviews(reviewsData);

        const analyticsData = await getProviderAnalytics(id);
        setAnalytics(analyticsData);

        const portfolioData = await getProviderPortfolios(id);
        setPortfolios(portfolioData);

      } catch (err) {
        setError("Failed to load provider details.");
        console.error("Error fetching provider data:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchProviderData();
  }, [id]);

  useEffect(() => {
    if (!provider || !userId) return;
    getUserFavorites(userId)
      .then(favorites => {
        const fav = favorites.find(f => f.provider.id === provider.id);
        setIsFavorite(!!fav);
        setFavoriteId(fav?.id || null);
      })
      .catch(() => setIsFavorite(false));
  }, [provider, userId]);

  const handleToggleFavorite = async () => {
    if (!provider || !userId) return;
    if (isFavorite) {
      try {
        await removeFavorite(provider.id, userId);
        setIsFavorite(false);
        setFavoriteId(null);
      } catch (err) {
        console.error("Failed to remove favorite", err);
      }
    } else {
      try {
        const newFavorite = await addFavorite({ user_id: userId, provider_id: provider.id });
        setIsFavorite(true);
        setFavoriteId(newFavorite.id);
      } catch (err) {
        console.error("Failed to add favorite", err);
      }
    }
  };

  const handleAddReview = async () => {
    if (!userId) return alert("Login required to add reviews.");
    if (!provider || !newReview.comment) return;
    try {
      const reviewData = {
        provider: provider.id,
        user_id: userId,
        rating: newReview.rating,
        comment: newReview.comment,
      };
      const savedReview = await addReview(reviewData);
      setReviews([savedReview, ...reviews]);
      setNewReview({ rating: 5, comment: "" });
    } catch (err) {
      alert(err.message || "Failed to submit review.");
    }
  };

  const handleBookNow = () => {
    navigate('/bookings', { state: { selectedProvider: provider } });
  };

  const renderStars = (rating) => {
    if (typeof rating !== 'number') return null;
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;

    for (let i = 0; i < fullStars; i++) {
      stars.push(<FiStar key={`full-${i}`} className="star-full" />);
    }

    if (hasHalfStar) {
      stars.push(
        <div key="half" className="star-half-container">
          <FiStar className="star-empty" />
          <FiStar className="star-half" />
        </div>
      );
    }

    const remainingStars = 5 - Math.ceil(rating);
    for (let i = 0; i < remainingStars; i++) {
      stars.push(<FiStar key={`empty-${i}`} className="star-empty" />);
    }

    return (
      <div className="star-rating">
        {stars}
        <span className="rating-value">{rating.toFixed(1)}</span>
      </div>
    );
  };

  const renderServiceTypeBadge = (serviceType) => {
    const colors = {
      electrician: "#4361ee",
      plumber: "#0e9f6e",
      cleaner: "#8b5cf6",
      handyman: "#f59e0b",
      painter: "#ec4899",
      carpenter: "#ef4444",
      gardener: "#10b981",
      mechanic: "#6b7280",
    };

    return (
      <span
        className="service-badge"
        style={{ backgroundColor: colors[serviceType?.toLowerCase()] || "#4361ee" }}
      >
        {serviceType}
      </span>
    );
  };

  if (loading) {
    return (
      <div className="loading-container">
        <LoadingSpinner size="large" />
        <p>Loading provider details...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-container">
        <div className="error-icon">⚠️</div>
        <h3>Error Loading Provider</h3>
        <p>{error}</p>
        <button className="retry-button" onClick={() => window.location.reload()}>
          Try Again
        </button>
      </div>
    );
  }

  if (!provider) {
    return (
      <div className="no-provider-container">
        <div className="no-provider-icon">🔍</div>
        <h3>Provider Not Found</h3>
        <p>We couldn't find the provider you're looking for.</p>
      </div>
    );
  }

  return (
    <div className="provider-detail-container">
      <AnimatePresence>
        {showConfirmation && (
          <motion.div
            className="booking-confirmation"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            transition={{ duration: 0.4 }}
          >
            <FiCheckCircle className="confirmation-icon" />
            <h3>Booking Confirmed!</h3>
            <p>Redirecting to scheduling page...</p>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="navigation-header">
        <button className="back-button" onClick={() => navigate(-1)}>
          <FiChevronLeft /> Back to Results
        </button>
        <div className="action-buttons">
          <button
            className={`favorite-button ${isFavorite ? 'active' : ''}`}
            onClick={handleToggleFavorite}
          >
            <FiHeart /> {isFavorite ? 'Saved' : 'Save'}
          </button>
          <button className="share-button">
            <FiShare2 /> Share
          </button>
        </div>
      </div>

      <motion.div
        className="provider-header"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="provider-avatar">
          {provider.avatar ? (
            <img src={provider.avatar} alt={provider.name} className="avatar-image" />
          ) : (
            <div className="avatar-placeholder">
              <FiUser />
            </div>
          )}
        </div>
        <div className="provider-info">
          <div className="provider-meta">
            <h1 className="provider-name">{provider.name}</h1>
            <div className="provider-tags">
              {renderServiceTypeBadge(provider.service_type)}
              <span className="experience-tag">
                <FiBriefcase /> {provider.experience || 'N/A'} years experience
              </span>
              <span className="verified-tag">
                <FiShield /> Verified Professional
              </span>
            </div>
          </div>
          <div className="rating-container">
            {renderStars(provider.rating)}
            <span className="review-count">({reviews.length} reviews)</span>
          </div>
        </div>
      </motion.div>

      <div className="provider-content">
        <div className="content-tabs">
          <button
            className={`tab-btn ${activeTab === 'details' ? 'active' : ''}`}
            onClick={() => setActiveTab('details')}
          >
            <FiInfo /> Details
          </button>
          <button
            className={`tab-btn ${activeTab === 'reviews' ? 'active' : ''}`}
            onClick={() => setActiveTab('reviews')}
          >
            <FiMessageSquare /> Reviews
          </button>
          <button
            className={`tab-btn ${activeTab === 'portfolio' ? 'active' : ''}`}
            onClick={() => setActiveTab('portfolio')}
          >
            <FiImage /> Portfolio
          </button>
        </div>

        <div className="content-grid">
          <div className="provider-details">
            <AnimatePresence mode="wait">
              {activeTab === 'details' && (
                <motion.div
                  key="details"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ duration: 0.3 }}
                >
                  <div className="detail-section">
                    <h2 className="section-title">About {provider.name}</h2>
                    <p className="provider-description">
                      {provider.description || "No description available."}
                    </p>
                  </div>

                  <div className="detail-section">
                    <h2 className="section-title">Service Details</h2>
                    <div className="detail-grid">
                      <div className="detail-card">
                        <div className="detail-icon"><FiStar /></div>
                        <div>
                          <h3 className="detail-label">Rating</h3>
                          {renderStars(provider.rating)}
                        </div>
                      </div>
                      <div className="detail-card">
                        <div className="detail-icon"><FiDollarSign /></div>
                        <div>
                          <h3 className="detail-label">Price</h3>
                          <p className="price-value">₹{provider.price_per_hour}/hour</p>
                        </div>
                      </div>
                      <div className="detail-card">
                        <div className="detail-icon"><FiClock /></div>
                        <div>
                          <h3 className="detail-label">Availability</h3>
                          <p className="detail-value">{provider.availability}</p>
                        </div>
                      </div>
                      <div className="detail-card">
                        <div className="detail-icon"><FiPhone /></div>
                        <div>
                          <h3 className="detail-label">Contact</h3>
                          <p className="contact-info">{provider.contact}</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {analytics && (
                    <div className="detail-section">
                      <h2 className="section-title">Provider Analytics</h2>
                      <div className="detail-grid">
                        <div className="detail-card">
                          <div className="detail-icon"><FiBriefcase /></div>
                          <div>
                            <h3 className="detail-label">Total Bookings</h3>
                            <p className="detail-value">{analytics.total_bookings}</p>
                          </div>
                        </div>
                        <div className="detail-card">
                          <div className="detail-icon"><FiAward /></div>
                          <div>
                            <h3 className="detail-label">Provider Score</h3>
                            <p className="detail-value">{analytics.score}/10</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="detail-section">
                    <h2 className="section-title">Service Area</h2>
                    <p className="location-info">
                      {provider.name} serves the following areas: {provider.service_area || "Not specified"}
                    </p>
                    <div className="map-container" style={{ height: '300px', width: '100%' }}>
                      <ProviderMap providers={[provider]} userLocation={null} />
                    </div>
                  </div>
                </motion.div>
              )}

              {activeTab === 'reviews' && (
                <motion.div
                  key="reviews"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ duration: 0.3 }}
                >
                  <div className="reviews-header">
                    <div className="rating-summary">
                      <div className="average-rating">{provider.rating.toFixed(1)}</div>
                      <div>{renderStars(provider.rating)}</div>
                      <p className="review-count">{reviews.length} reviews</p>
                    </div>
                    <div className="add-review-form">
                      <h3>Write a Review</h3>
                      <div className="star-input">
                        <span>Your Rating:</span>
                        {[1, 2, 3, 4, 5].map(star => (
                          <FiStar
                            key={star}
                            className={star <= newReview.rating ? 'star-full' : 'star-empty'}
                            onClick={() => setNewReview({ ...newReview, rating: star })}
                          />
                        ))}
                      </div>
                      <textarea
                        placeholder="Share your experience..."
                        value={newReview.comment}
                        onChange={(e) => setNewReview({ ...newReview, comment: e.target.value })}
                      />
                      <button onClick={handleAddReview} className="add-review-button">
                        Submit Review
                      </button>
                    </div>
                  </div>

                  <div className="reviews-container">
                    {reviews.length > 0 ? reviews.map(review => {
                      return (
                        <div key={review.id} className="review-card">
                          <div className="review-header">
                            <div className="reviewer-info">
                              <div className="reviewer-avatar">
                                {review.user?.user_id?.charAt(0).toUpperCase() || "A"}
                              </div>
                              <div>
                                <h4 className="reviewer-name">{review.user?.user_id || "Anonymous"}</h4>
                                <div className="review-date">{new Date(review.created_at).toLocaleDateString()}</div>
                              </div>
                            </div>
                            <div className="review-rating">
                              {renderStars(review.rating)}
                            </div>
                          </div>
                          <p className="review-comment">{review.comment}</p>
                        </div>
                      );
                    }) : <p>No reviews yet. Be the first to leave a review!</p>}
                  </div>
                </motion.div>
              )}

              {activeTab === 'portfolio' && (
                <motion.div
                  key="portfolio"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ duration: 0.3 }}
                >
                  <div className="portfolio-header">
                    <h2 className="section-title">Previous Projects</h2>
                    <p className="portfolio-subtitle">Examples of {provider.name}'s work</p>
                  </div>
                  <div className="portfolio-grid">
                    {portfolios.length > 0 ? portfolios.map(item => (
                      <div key={item.id} className="portfolio-card">
                        <div className="portfolio-image">
                          {item.image ? (
                            <img src={item.image} alt={item.title} style={{ width: '100%', height: '150px', objectFit: 'cover' }} />
                          ) : (
                            <div className="image-placeholder"><FiImage /></div>
                          )}
                        </div>
                        <div className="portfolio-info">
                          <h3 className="portfolio-title">{item.title}</h3>
                          <p className="portfolio-description">{item.description}</p>
                        </div>
                      </div>
                    )) : <p>No portfolio items available.</p>}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="provider-sidebar">
            <motion.div
              className="booking-card"
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.3 }}
            >
              <h2 className="booking-title">Schedule Service</h2>
              <div className="booking-summary">
                <div className="summary-item">
                  <span>Service:</span>
                  <span>{provider.service_type}</span>
                </div>
                <div className="summary-item">
                  <span>Rate:</span>
                  <span>₹{provider.price_per_hour}/hour</span>
                </div>
                <div className="summary-item">
                  <span>Availability:</span>
                  <span>{provider.availability}</span>
                </div>
                <div className="summary-item total">
                  <span>Total (est. 2 hrs):</span>
                  <span>₹{provider.price_per_hour * 2}</span>
                </div>
              </div>
              <motion.button
                onClick={handleBookNow}
                className="book-now-button"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.98 }}
              >
                <FiCalendar /> Book Now
              </motion.button>
              <div className="booking-assurance">
                <FiCheckCircle className="assurance-icon" />
                <p>Secure booking with satisfaction guarantee</p>
              </div>
            </motion.div>

            <div className="contact-card">
              <h3 className="contact-title">Need Assistance?</h3>
              <p className="contact-text">
                Our support team is here to help with any questions.
              </p>
              <div className="contact-options">
                <a href={`tel:${provider.contact}`} className="contact-option">
                  <FiPhone /> Call Provider
                </a>
                <a href={`mailto:${provider.email || 'support@example.com'}`} className="contact-option">
                  <FiMessageSquare /> Send Message
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProviderDetailPage;