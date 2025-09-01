import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './HeroSection.css';


const HeroSection = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      navigate(`/providers?service=${searchTerm.trim()}`);
    }
  };

  const handleCategoryClick = (service) => {
    navigate(`/providers?service=${service.toLowerCase()}`);
  };

  const popularServices = [
    { name: 'Cleaning', icon: 'bi-trash' },
    { name: 'Plumber', icon: 'bi-wrench-adjustable' },
    { name: 'Electrician', icon: 'bi-lightning' },
    { name: 'Painting', icon: 'bi-paint-bucket' },
  ];

  return (
    <div className="hero-section">
      <div className="hero-overlay"></div>
      <div className="hero-content">
        <h1 className="hero-title">Find Trusted Professionals for Any Services</h1>
        <p className="hero-subtitle">Get your tasks done with our network of verified and skilled experts.</p>
        {/* <PriceEstimator /> */}

        <form className="hero-search-form" onSubmit={handleSearch}>
          <input
            type="text"
            className="hero-search-input"
            placeholder="What service do you need today?"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <button type="submit" className="hero-search-button">
            Search
          </button>
        </form>

        <div className="popular-services">
          <span>Popular:</span>
          <ul>
            {popularServices.map(service => (
              <li key={service.name} onClick={() => handleCategoryClick(service.name)}>
                <i className={`bi ${service.icon}`}></i> {service.name}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};

export default HeroSection;