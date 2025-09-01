import React from 'react';
import { useNavigate } from 'react-router-dom';
import './RecommendedPriceCheck.css';

const RecommendedPriceCheck = ({ serviceName, city }) => {
    const navigate = useNavigate();

    const handleCheckPrice = () => {
        if (!serviceName || !city) {
            // Navigate to the generic page if data is missing
            navigate('/predict-price');
            return;
        }
        // Navigate to the prediction page with pre-filled data
        navigate('/predict-price', {
            state: {
                service_type: serviceName,
                city: city,
            }
        });
    };

    return (
        <div className="price-check-card">
            <h4>Worried about the cost?</h4>
            <p>Get an instant price estimate for any services in {city}.</p>
            <button onClick={handleCheckPrice}>Check Estimated Price</button>
        </div>
    );
};

export default RecommendedPriceCheck;