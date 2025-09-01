import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { getProviderAnalytics } from "../services/api";
import { useAppContext } from "../context/AppContext";
import './ProviderCard.css';

function ProviderCard({ provider }) {
  const { state } = useAppContext();
  const [analytics, setAnalytics] = useState(null);

  useEffect(() => {
    if (provider?.id) {
      getProviderAnalytics(provider.id)
        .then(data => setAnalytics(data))
        .catch(() => {});
    }
  }, [provider.id]);

  const renderStars = (rating) => {
    return Array.from({ length: 5 }).map((_, index) => {
      const starValue = index + 1;
      let starClass = "star";
      
      if (starValue <= rating) {
        starClass += " star-full";
      } else if (starValue - 0.5 <= rating) {
        starClass += " star-half";
      } else {
        starClass += " star-empty";
      }
      
      return <i key={index} className={starClass}></i>;
    });
  };

  const formatPhoneNumber = (phone) => {
    const cleaned = ('' + phone).replace(/\D/g, '');
    const match = cleaned.match(/^(\d{3})(\d{3})(\d{4})$/);
    if (match) {
      return '(' + match[1] + ') ' + match[2] + '-' + match[3];
    }
    return phone;
  };

  const getAvailabilityClass = (availability) => {
    if (availability === "Available Now") return "available-now";
    if (availability === "Limited Availability") return "limited-availability";
    return "not-available";
  };

  return (
    <div className="provider-card">
      <Link to={`/providers/${provider.id}`} className="provider-link">
        <div className="card-header">
          <div className="provider-basic-info">
            <h3 className="provider-name">{provider.name}</h3>
            <p className="service-type">{provider.service_type}</p>
          </div>
          {analytics && (
            <div className="provider-score">
              <span className="score-value">{analytics.score.toFixed(1)}</span>
              <span className="score-label">Score</span>
            </div>
          )}
        </div>

        <div className="card-content">
          <div className="rating-section">
            <div className="stars-container">
              {renderStars(provider.rating)}
            </div>
            <span className="rating-value">{provider.rating.toFixed(1)}</span>
            <span className="review-count">({provider.reviews || 12} reviews)</span>
          </div>

          <div className="provider-skills">
            {provider.skills?.slice(0, 3).map((skill, index) => (
              <span key={index} className="skill-tag">{skill}</span>
            ))}
          </div>

          <div className="card-details">
            <div className="price-section">
              <span className="price-label">Starting at</span>
              <span className="price">₹{provider.price_per_hour}/hr</span>
            </div>

            <div className={`availability ${getAvailabilityClass(provider.availability)}`}>
              <i className="availability-icon"></i>
              {provider.availability}
            </div>
          </div>

          <div className="contact-info">
            <div className="contact-item">
              <i className="fas fa-phone"></i>
              <span>{formatPhoneNumber(provider.contact)}</span>
            </div>
            {provider.location && (
              <div className="contact-item">
                <i className="fas fa-map-marker-alt"></i>
                <span>{provider.location}</span>
              </div>
            )}
          </div>

          <div className="card-footer">
            <span className="view-profile">View Profile</span>
            <i className="fas fa-arrow-right"></i>
          </div>
        </div>
      </Link>
    </div>
  );
}

export default ProviderCard;