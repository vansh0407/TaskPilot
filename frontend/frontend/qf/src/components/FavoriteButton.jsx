"use client"

import { useEffect, useState } from "react"
import { useAppContext } from "../context/AppContext"
import { addFavorite, removeFavorite } from "../services/api"
import './FavoriteButton.css'

function FavoriteButton({ providerId }) {
  const { state, dispatch, addToFavorites, removeFromFavorites } = useAppContext()
  const [isFavorite, setIsFavorite] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (state.user && state.favorites) {
      setIsFavorite(state.favorites.some(favorite => favorite.provider.id === providerId))
    } else {
      setIsFavorite(false);
    }
  }, [state.favorites, providerId, state.user])

  const handleToggleFavorite = async (event) => {
    event.preventDefault();
    event.stopPropagation(); // Prevent click event from bubbling up to parent Link
    if (!state.user) {
      setError("Please log in to manage favorites")
      setTimeout(() => setError(null), 3000)
      return
    }

    setLoading(true)
    setError(null)

    try {
      if (isFavorite) {
        const favorite = state.favorites.find(fav => fav.provider.id === providerId)
        if (favorite) {
           await removeFavorite(providerId, state.user.user_id)
           removeFromFavorites(favorite.id)
        }
        setIsFavorite(false)
      } else {
        const favoriteData = { user_id: state.user.user_id, provider_id: providerId }
        const newFavorite = await addFavorite(favoriteData)
        addToFavorites(newFavorite)
        setIsFavorite(true)
      }
    } catch (err) {
      setError(err.message || "Failed to update favorite")
      console.error("Error updating favorite:", err)
      setIsFavorite(isFavorite); 
      setTimeout(() => setError(null), 3000)
    } finally {
      setLoading(false)
    }
  }

  const isLoadingFavorite = state.user && state.favorites === null;

  return (
    <div className="favorite-button-container">
      <button
        onClick={handleToggleFavorite}
        disabled={loading || isLoadingFavorite}
        className={`favorite-button ${isFavorite ? "favorite" : "not-favorite"} ${loading || isLoadingFavorite ? "disabled" : ""}`}
      >
        {loading ? "..." : isLoadingFavorite ? "Loading..." : isFavorite ? "Unfavorite" : "Favorite"}
      </button>
      {error && (
        <p className="error-text">{error}</p>
      )}
    </div>
  )
}

export default FavoriteButton