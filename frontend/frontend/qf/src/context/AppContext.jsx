"use client"

import { createContext, useContext, useReducer } from "react"

const AppContext = createContext()

const initialState = {
  user: JSON.parse(localStorage.getItem('user')) || null,
  providers: [],
  favorites: [],
  bookings: [],
  cart: [],
  loading: false,
  error: null,
  searchFilters: {
    serviceType: "",
    minRating: "",
    maxPrice: "",
  },
  lastUpdated: null,
}

function appReducer(state, action) {
  switch (action.type) {
    case 'LOGIN_SUCCESS':
      localStorage.setItem('user', JSON.stringify(action.payload.user));
      return { ...state, user: action.payload.user, error: null };
    
    case 'LOGOUT':
      localStorage.removeItem('user');
      return { ...state, user: null, favorites: [], bookings: [], cart: [] };

    case "UPDATE_USER":
      const updatedUser = { ...state.user, ...action.payload };
      localStorage.setItem('user', JSON.stringify(updatedUser));
      return { ...state, user: updatedUser };

    case "SET_LOADING":
      return { ...state, loading: action.payload }
    case "SET_ERROR":
      return { ...state, error: action.payload, loading: false }
    case "CLEAR_ERROR":
      return { ...state, error: null }

    case "SET_PROVIDERS":
      console.log("Setting providers:", JSON.stringify(action.payload, null, 2));
      return { ...state, providers: action.payload, loading: false, lastUpdated: new Date().toISOString() }

    case "SET_FAVORITES":
      return { ...state, favorites: action.payload, loading: false }
    case "ADD_FAVORITE":
      return { ...state, favorites: [...state.favorites, action.payload] }
    case "REMOVE_FAVORITE":
      return { 
        ...state, 
        favorites: state.favorites.filter((fav) => fav.id !== action.payload) 
      }

    case "SET_BOOKINGS":
      return { ...state, bookings: action.payload, loading: false }
    case "ADD_BOOKING":
      return { ...state, bookings: [...state.bookings, action.payload] }
    case "UPDATE_BOOKING":
      return {
        ...state,
        bookings: state.bookings.map((booking) =>
          booking.id === action.payload.id ? { ...booking, ...action.payload.updates } : booking,
        ),
      }
    case "REMOVE_BOOKING":
      return { ...state, bookings: state.bookings.filter((booking) => booking.id !== action.payload) }

    // ✅ Flexible cart handling
    case "SET_CART":
      console.log("Setting cart with payload:", JSON.stringify(action.payload, null, 2));
      return { 
        ...state, 
        cart: Array.isArray(action.payload) 
          ? action.payload.filter(item => item && (item.provider || item.provider_id)) 
          : [], 
        loading: false 
      }

    case "ADD_TO_CART":
      console.log("Adding to cart:", JSON.stringify(action.payload, null, 2));
      if (!action.payload?.provider && !action.payload?.provider_id) {
        console.error("Invalid cart item, missing provider or provider_id:", JSON.stringify(action.payload, null, 2));
        return state;
      }
      return { 
        ...state, 
        cart: [...state.cart, action.payload].filter(item => item && (item.provider || item.provider_id)) 
      }

    case "REMOVE_FROM_CART":
      return { 
        ...state, 
        cart: state.cart.filter((item) => {
          if (!item) return false;
          // ✅ Match by id OR provider_id
          return item.id !== action.payload && item.provider_id !== action.payload;
        }) 
      }

    case "CLEAR_CART":
      return { ...state, cart: [] }

    case "SET_SEARCH_FILTERS":
      return { ...state, searchFilters: { ...state.searchFilters, ...action.payload } }
    case "CLEAR_SEARCH_FILTERS":
      return { ...state, searchFilters: { serviceType: "", minRating: "", maxPrice: "" } }

    default:
      return state
  }
}

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(appReducer, initialState)

  const contextValue = {
    state,
    dispatch,
    addToFavorites: (favorite) => dispatch({ type: "ADD_FAVORITE", payload: favorite }),
    removeFromFavorites: (favoriteId) => dispatch({ type: "REMOVE_FAVORITE", payload: favoriteId }),
    addToCart: (cartItem) => dispatch({ type: "ADD_TO_CART", payload: cartItem }),
    removeFromCart: (cartId) => dispatch({ type: "REMOVE_FROM_CART", payload: cartId }),
    clearCart: () => dispatch({ type: "CLEAR_CART" }),
    updateSearchFilters: (filters) => dispatch({ type: "SET_SEARCH_FILTERS", payload: filters }),
    clearSearchFilters: () => dispatch({ type: "CLEAR_SEARCH_FILTERS" }),
    clearError: () => dispatch({ type: "CLEAR_ERROR" }),
  }

  return <AppContext.Provider value={contextValue}>{children}</AppContext.Provider>
}

export function useAppContext() {
  const context = useContext(AppContext)
  if (!context) {
    throw new Error("useAppContext must be used within an AppProvider")
  }
  return context
}

export function useUser() {
  const { state } = useAppContext()
  return state.user
}

export function useProviders() {
  const { state } = useAppContext()
  return state.providers
}

export function useFavorites() {
  const { state } = useAppContext()
  return state.favorites
}

export function useBookings() {
  const { state } = useAppContext()
  return state.bookings
}

export function useCart() {
  const { state } = useAppContext()
  return state.cart
}
