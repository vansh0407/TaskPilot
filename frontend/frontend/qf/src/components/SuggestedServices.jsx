"use client"

import { useState, useEffect } from 'react';
import { useAppContext } from '../context/AppContext';
import { getRecommendations } from '../services/api';
import ProviderCard from './ProviderCard';
import LoadingSpinner from './LoadingSpinner';
import ErrorMessage from './ErrorMessage';

function SuggestedServices() {
  const { state } = useAppContext();
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (state.user?.user_id) {
      fetchSuggestions();
    }
  }, [state.user]);

  const fetchSuggestions = async () => {
    setLoading(true);
    setError(null);
    try {
      // Pass the user's city if available, otherwise the backend will use a default
      const city = state.user?.city || ''; 
      const data = await getRecommendations(state.user.user_id, city);
      setSuggestions(data);
    } catch (err) {
      setError('Could not load suggestions at this time.');
      console.error("Error fetching suggestions:", err);
    } finally {
      setLoading(false);
    }
  };
  
  // Don't render the component if the user is not logged in
  if (!state.user) {
    return null;
  }

  return (
    <section className="section suggested-services">
      <div className="section-header">
        <h2 className="section-title">Suggested for You</h2>
        <p className="section-subtitle">Based on your activity, location, and local trends.</p>
      </div>
      
      {loading && <LoadingSpinner />}
      
      {error && <ErrorMessage message={error} onRetry={fetchSuggestions} />}
      
      {!loading && !error && (
        <div className="providers-grid">
          {suggestions.length > 0 ? (
            suggestions.map((provider) => <ProviderCard key={provider.id} provider={provider} />)
          ) : (
            <p className="no-suggestions">No specific suggestions for you right now. Explore our popular services below!</p>
          )}
        </div>
      )}
    </section>
  );
}

export default SuggestedServices;