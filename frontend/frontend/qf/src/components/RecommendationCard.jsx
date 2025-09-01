import React from 'react';
import { Link } from 'react-router-dom';
import { FaStar } from 'react-icons/fa';
import './RecommendationCard.css';

const RecommendationCard = ({ provider, reason }) => {
  if (!provider) {
    return null;
  }

  return (
    <div className="recommendation-card-final">
      {/* --- THIS IS THE LINK TO FIX --- */}
      <Link to={`/providers/${provider.id}`} className="card-link-final">
      {/* ------------------------------- */}
        <div className="card-header-final">
          <h4 className="provider-name-final">{provider.name}</h4>
          <div className="provider-rating-final">
            <FaStar className="star-icon-final" />
            <span>{provider.rating.toFixed(1)}</span>
          </div>
        </div>
        <p className="provider-service-final">{provider.service_type}</p>

        {reason && (
          <div className="recommendation-reason-final">
            <p>{reason}</p>
          </div>
        )}
      </Link>
    </div>
  );
};

export default RecommendationCard;