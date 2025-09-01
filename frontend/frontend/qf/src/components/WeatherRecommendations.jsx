import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getCategories } from '../services/api';
import ServiceCard from './ServiceCard'; // Import the new reusable component
import LoadingSpinner from './LoadingSpinner';
import ErrorMessage from './ErrorMessage';
import './WeatherRecommendations.css';

const WeatherRecommendations = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        setLoading(true);
        const data = await getCategories();
        // Display the top 4 services
        setCategories(data.slice(0, 4));
      } catch (err) {
        setError('Failed to load top services.');
        console.error("Error fetching categories:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchCategories();
  }, []);

  const handleServiceClick = (categoryId) => {
    navigate(`/subcategories/${categoryId}`);
  };

  return (
    <div className="top-services-container">
      <div className="top-services-header">
          <h2 className="top-services-title">Top Services For You</h2>
      </div>
      {loading && <LoadingSpinner />}
      {error && <ErrorMessage message={error} />}
      {!loading && !error && (
        <div className="top-services-grid">
          {categories.map((category) => (
            <ServiceCard
              key={category.id}
              name={category.name}
              image={category.image || "/placeholder.svg"}
              onClick={() => handleServiceClick(category.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default WeatherRecommendations;