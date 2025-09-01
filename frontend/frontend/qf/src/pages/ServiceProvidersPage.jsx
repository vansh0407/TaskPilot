// ServiceProvidersPage.jsx
"use client"

import { useState, useEffect, useMemo, useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import { useAppContext } from "../context/AppContext";
import { getServiceProviders, getUserFavorites } from "../services/api";
import ProviderCard from "../components/ProviderCard";
import LoadingSpinner from "../components/LoadingSpinner";
import ErrorMessage from "../components/ErrorMessage";
import ProviderMap from "../components/ProviderMap";
import { 
  FiFilter, FiX, FiStar, FiDollarSign, 
  FiChevronDown, FiChevronUp, FiSearch, 
  FiMap, FiList, FiNavigation 
} from "react-icons/fi";
import "./ServiceProvidersPage.css";

function ServiceProvidersPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { state, dispatch } = useAppContext();
  const [providers, setProviders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [showFilters, setShowFilters] = useState(false);
  const [expandedFilter, setExpandedFilter] = useState(null);
  const [userLocation, setUserLocation] = useState(null);
  const [viewMode, setViewMode] = useState('split'); // 'split', 'list', or 'map'
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState("");
  const [showBackToTop, setShowBackToTop] = useState(false);

  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("rating");
  const [favorites, setFavorites] = useState([]);
  const userId = state.user?.id;
  const [filters, setFilters] = useState({
    subcategoryId: searchParams.get("subcategory_id") || "",
    serviceType: searchParams.get("service") || "",
    minRating: searchParams.get("min_rating") || "",
    maxPrice: searchParams.get("max_price") || "",
  });

  // Debounce search input
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearchQuery(searchQuery);
    }, 300);

    return () => {
      clearTimeout(handler);
    };
  }, [searchQuery]);

  // Get user location
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          });
        },
        (err) => {
          console.error("Error getting user location:", err);
          setUserLocation({ lat: 22.3072, lng: 73.1812 });
        }
      );
    } else {
      setUserLocation({ lat: 22.3072, lng: 73.1812 });
    }
  }, []);
  
  // Get user favorites
  useEffect(() => {
    if (userId) {
      getUserFavorites(userId)
        .then(favs => setFavorites(favs))
        .catch(() => setFavorites([]));
    }
  }, [userId]);

  // Fetch providers
  useEffect(() => {
    fetchProviders();
  }, []);

  // Check scroll position for back to top button
  useEffect(() => {
    const checkScroll = () => {
      setShowBackToTop(window.scrollY > 400);
    };
    
    window.addEventListener('scroll', checkScroll);
    return () => window.removeEventListener('scroll', checkScroll);
  }, []);

  // Fetch providers function
  const fetchProviders = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getServiceProviders();
      if (!data || data.error) {
        throw new Error(data?.error || "No service providers available");
      }
      setProviders(data);
      dispatch({ type: "SET_PROVIDERS", payload: data });
    } catch (err) {
      setError(err.message || "Failed to load service providers. Please check if the backend server is running.");
      console.error("Error fetching providers:", err);
    } finally {
      setLoading(false);
    }
  };

  // Filter and sort providers
  const filteredAndSortedProviders = useMemo(() => {
    let filtered = [...providers];

    if (filters.subcategoryId) {
      filtered = filtered.filter(
        (provider) => provider.subcategory?.id === parseInt(filters.subcategoryId)
      );
    }

    if (filters.serviceType) {
      filtered = filtered.filter(
        (provider) =>
          provider.service_type.toLowerCase().includes(filters.serviceType.toLowerCase())
      );
    }
    if (filters.minRating) {
      filtered = filtered.filter((provider) => provider.rating >= Number.parseFloat(filters.minRating));
    }
    if (filters.maxPrice) {
      filtered = filtered.filter((provider) => provider.price_per_hour <= Number.parseFloat(filters.maxPrice));
    }

    if (debouncedSearchQuery) {
      filtered = filtered.filter((provider) =>
        provider.name.toLowerCase().includes(debouncedSearchQuery.toLowerCase()) ||
        provider.service_type.toLowerCase().includes(debouncedSearchQuery.toLowerCase())
      );
    }

    switch (sortBy) {
      case 'rating':
        filtered.sort((a, b) => b.rating - a.rating);
        break;
      case 'price_asc':
        filtered.sort((a, b) => a.price_per_hour - b.price_per_hour);
        break;
      case 'price_desc':
        filtered.sort((a, b) => b.price_per_hour - a.price_per_hour);
        break;
      case 'distance':
        if (userLocation) {
          filtered.sort((a, b) => {
            const distA = calculateDistance(userLocation.lat, userLocation.lng, a.latitude, a.longitude);
            const distB = calculateDistance(userLocation.lat, userLocation.lng, b.latitude, b.longitude);
            return distA - distB;
          });
        }
        break;
      default:
        break;
    }

    return filtered;
  }, [providers, filters, debouncedSearchQuery, sortBy, userLocation]);

  // Calculate distance between coordinates
  const calculateDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371; // Earth's radius in km
    const dLat = deg2rad(lat2 - lat1);
    const dLon = deg2rad(lon2 - lon1);
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) * 
      Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a)); 
    return R * c; // Distance in km
  };

  const deg2rad = (deg) => {
    return deg * (Math.PI/180);
  };

  // Handle filter changes
  const handleFilterChange = (name, value) => {
    const newFilters = { ...filters, [name]: value };
    setFilters(newFilters);
    setSearchParams(newFilters);
  };

  // Clear all filters
  const clearFilters = () => {
    setFilters({ serviceType: "", minRating: "", maxPrice: "", subcategoryId: "" });
    setSearchQuery("");
    setSearchParams({});
  };

  // Toggle filter sections
  const toggleFilterSection = (filterName) => {
    setExpandedFilter(expandedFilter === filterName ? null : filterName);
  };

  // Scroll to top function
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Service types for filter
  const serviceTypes = [
    "electrician", "plumber", "Cleaning",
    "Man Salon", "Painting", "Gardening"
  ];

  return (
    <div className="providers-page-container">
      <div className="providers-page-header">
        <div className="header-content">
          <h1 className="page-title">Find Trusted Service Professionals</h1>
          <p className="page-subtitle">Connect with certified experts for all your home service needs</p>
        </div>
        
        <div className="header-actions">
          <div className="search-container">
            <FiSearch className="search-icon" />
            <input
              type="text"
              placeholder="Search by name, service..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="search-input"
            />
          </div>
          
          <div className="controls-group">
            <div className="sort-container">
              <label htmlFor="sort-by" className="sort-label">Sort by:</label>
              <div className="custom-select">
                <select
                  id="sort-by"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="sort-select"
                >
                  <option value="rating">Highest Rating</option>
                  <option value="price_asc">Price: Low to High</option>
                  <option value="price_desc">Price: High to Low</option>
                  {userLocation && <option value="distance">Distance</option>}
                </select>
                <div className="select-arrow">
                  <FiChevronDown />
                </div>
              </div>
            </div>
            
            <div className="view-toggle-group">
              <button 
                className={`view-toggle-btn ${viewMode === 'list' ? 'active' : ''}`}
                onClick={() => setViewMode('list')}
                aria-label="List view"
              >
                <FiList />
              </button>
              <button 
                className={`view-toggle-btn ${viewMode === 'split' ? 'active' : ''}`}
                onClick={() => setViewMode('split')}
                aria-label="Split view"
              >
                <FiNavigation />
              </button>
              <button 
                className={`view-toggle-btn ${viewMode === 'map' ? 'active' : ''}`}
                onClick={() => setViewMode('map')}
                aria-label="Map view"
              >
                <FiMap />
              </button>
            </div>
            
            <button
              className={`filter-toggle ${Object.values(filters).some(val => val) ? 'active' : ''}`}
              onClick={() => setShowFilters(!showFilters)}
            >
              <FiFilter className="filter-icon" />
              Filters
              {Object.values(filters).some(val => val) && (
                <span className="filter-indicator"></span>
              )}
            </button>
          </div>
        </div>
      </div>

      <div className="providers-page-layout">
        <aside className={`filters-sidebar ${showFilters ? 'visible' : ''}`}>
          <div className="sidebar-header">
            <h2 className="filter-title">Filter Results</h2>
            <button
              className="close-filters"
              onClick={() => setShowFilters(false)}
              aria-label="Close filters"
            >
              <FiX />
            </button>
          </div>
          
          <div className="filter-group">
            <div
              className="filter-header"
              onClick={() => toggleFilterSection('serviceType')}
            >
              <span>Service Type</span>
              {expandedFilter === 'serviceType' ? <FiChevronUp /> : <FiChevronDown />}
            </div>
            
            {expandedFilter === 'serviceType' && (
              <div className="filter-options">
                <div className="service-type-grid">
                  {serviceTypes.map(type => (
                    <button
                      key={type}
                      className={`service-type-btn ${filters.serviceType === type ? 'active' : ''}`}
                      onClick={() => handleFilterChange("serviceType", type)}
                    >
                      {type.charAt(0).toUpperCase() + type.slice(1)}
                    </button>
                  ))}
                </div>
                {filters.serviceType && (
                  <button
                    className="clear-option"
                    onClick={() => handleFilterChange("serviceType", "")}
                  >
                    Clear selection
                  </button>
                )}
              </div>
            )}
          </div>
          
          <div className="filter-group">
            <div
              className="filter-header"
              onClick={() => toggleFilterSection('minRating')}
            >
              <span><FiStar className="filter-icon" /> Minimum Rating</span>
              {expandedFilter === 'minRating' ? <FiChevronUp /> : <FiChevronDown />}
            </div>
            
            {expandedFilter === 'minRating' && (
              <div className="filter-options">
                <div className="rating-options">
                  {[3, 4, 4.5].map(rating => (
                    <button
                      key={rating}
                      className={`rating-option ${filters.minRating === String(rating) ? 'active' : ''}`}
                      onClick={() => handleFilterChange("minRating", String(rating))}
                    >
                      <div className="stars">
                        {[...Array(5)].map((_, i) => (
                          <FiStar key={i} className={i < rating ? "filled" : ""} />
                        ))}
                      </div>
                      <span>{rating}+</span>
                    </button>
                  ))}
                </div>
                {filters.minRating && (
                  <button
                    className="clear-option"
                    onClick={() => handleFilterChange("minRating", "")}
                  >
                    Any rating
                  </button>
                )}
              </div>
            )}
          </div>
          
          <div className="filter-group">
            <div
              className="filter-header"
              onClick={() => toggleFilterSection('maxPrice')}
            >
              <span><FiDollarSign className="filter-icon" /> Max Price per Hour</span>
              {expandedFilter === 'maxPrice' ? <FiChevronUp /> : <FiChevronDown />}
            </div>
            
            {expandedFilter === 'maxPrice' && (
              <div className="filter-options">
                <div className="price-input-container">
                  <span className="currency">₹</span>
                  <input
                    type="number"
                    placeholder="Enter max price"
                    value={filters.maxPrice}
                    onChange={(e) => handleFilterChange("maxPrice", e.target.value)}
                    className="price-input"
                    min="1"
                  />
                </div>
                <div className="price-slider-container">
                  <input
                    type="range"
                    min="10"
                    max="1000"
                    step="5"
                    value={filters.maxPrice || 100}
                    onChange={(e) => handleFilterChange("maxPrice", e.target.value)}
                    className="price-slider"
                  />
                  <div className="slider-labels">
                    <span>₹10</span>
                    <span>₹1000</span>
                  </div>
                </div>
                <div className="price-ranges">
                  {[100, 200, 300, 400].map(price => (
                    <button
                      key={price}
                      className={`price-chip ${filters.maxPrice === String(price) ? 'active' : ''}`}
                      onClick={() => handleFilterChange("maxPrice", String(price))}
                    >
                      ₹{price}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
          
          <div className="filter-footer">
            <button onClick={clearFilters} className="clear-filters-button">
              Reset All Filters
            </button>
          </div>
        </aside>

        <div className={`providers-content-wrapper ${viewMode}`}>
          {(viewMode === 'split' || viewMode === 'list') && (
            <main className="providers-results">
              <div className="results-header">
                <div className="results-info">
                  <p className="results-count">
                    {filteredAndSortedProviders.length} {filteredAndSortedProviders.length === 1 ? 'professional' : 'professionals'} available
                  </p>
                  {userLocation && (
                    <p className="location-info">
                      <FiNavigation /> Sorted by {sortBy === 'distance' ? 'distance from you' : sortBy.replace('_', ' ')}
                    </p>
                  )}
                </div>
                {Object.values(filters).some(val => val) && (
                  <div className="active-filters">
                    {filters.serviceType && (
                      <span className="active-filter-tag">
                        {filters.serviceType.charAt(0).toUpperCase() + filters.serviceType.slice(1)}
                        <button onClick={() => handleFilterChange("serviceType", "")} aria-label="Remove filter">
                          <FiX />
                        </button>
                      </span>
                    )}
                    {filters.minRating && (
                      <span className="active-filter-tag">
                        Rating: {filters.minRating}+
                        <button onClick={() => handleFilterChange("minRating", "")} aria-label="Remove filter">
                          <FiX />
                        </button>
                      </span>
                    )}
                    {filters.maxPrice && (
                      <span className="active-filter-tag">
                        Max: ${filters.maxPrice}/hr
                        <button onClick={() => handleFilterChange("maxPrice", "")} aria-label="Remove filter">
                          <FiX />
                        </button>
                      </span>
                    )}
                  </div>
                )}
              </div>

              {loading && <LoadingSpinner />}
              {error && <ErrorMessage message={error} onRetry={fetchProviders} />}
              
              {!loading && !error && (
                <div className="providers-grid">
                  {filteredAndSortedProviders.length > 0 ? (
                    filteredAndSortedProviders.map((provider) => (
                      <ProviderCard 
                        key={provider.id} 
                        provider={provider} 
                        favorites={favorites} 
                        userLocation={userLocation}
                      />
                    ))
                  ) : (
                    <div className="no-results">
                      <div className="no-results-content">
                        <div className="no-results-icon">🔍</div>
                        <h3 className="no-results-text">No professionals match your criteria</h3>
                        <p className="no-results-subtext">Try adjusting your filters or search terms</p>
                        <button onClick={clearFilters} className="clear-filters-button">
                          Clear All Filters
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </main>
          )}
          
          {(viewMode === 'split' || viewMode === 'map') && (
            <div className="providers-map-container">
              {userLocation ? (
                <ProviderMap 
                  providers={filteredAndSortedProviders} 
                  userLocation={userLocation} 
                />
              ) : (
                <div className="map-loading">
                  <div className="loading-spinner"></div>
                  <p>Loading map...</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {showBackToTop && (
        <button className="back-to-top" onClick={scrollToTop} aria-label="Back to top">
          <FiChevronUp />
        </button>
      )}
    </div>
  );
}

export default ServiceProvidersPage;