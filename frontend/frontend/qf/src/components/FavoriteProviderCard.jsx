"use client"

import { useState } from "react"
import { Link } from "react-router-dom"
import { useAppContext } from "../context/AppContext"
import { removeFavorite } from "../services/api"
import './FavoriteProviderCard.css'

function FavoriteProviderCard({ favorite }) {
  const { state, dispatch } = useAppContext() // Use dispatch directly
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const handleRemoveFavorite = async () => {
    if (!state.user) {
      setError("Please log in to manage favorites")
      setTimeout(() => setError(null), 3000)
      return
    }

    setLoading(true)
    setError(null)

    try {
      await removeFavorite(favorite.provider.id, state.user.user_id)
      dispatch({ type: 'REMOVE_FAVORITE', payload: favorite.id })
    } catch (err) {
      setError(err.message || "Failed to remove favorite")
      console.error("Error removing favorite:", err)
      setTimeout(() => setError(null), 3000)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="favorite-provider-container">
      <div className="favorite-provider-header">
        <h3 className="provider-name">{favorite.provider.name}</h3>
        <button
          onClick={handleRemoveFavorite}
          disabled={loading}
          className={`remove-button ${loading ? "disabled" : ""}`}
        >
          {loading ? "Removing..." : "Remove"}
        </button>
      </div>
      <p className="provider-info">Service: {favorite.provider.service_type}</p>
      <p className="provider-info">Rating: {favorite.provider.rating} / 5</p>
      <p className="provider-info">Price: ₹{favorite.provider.price_per_hour}/hour</p>
      <Link
        to={`/providers/${favorite.provider.id}`}
        className="view-details-link"
      >
        View Details
      </Link>
      {error && (
        <p className="error-text">{error}</p>
      )}
    </div>
  )
}

export default FavoriteProviderCard