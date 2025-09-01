"use client"

import { useState, useEffect, useMemo } from "react";
import { useAppContext } from "../context/AppContext";
import { getUserBookings } from "../services/api";
import BookingCard from "./BookingCard";
import LoadingSpinner from "./LoadingSpinner";
import ErrorMessage from "./ErrorMessage";
import './BookingList.css';

function BookingList({ refreshTrigger }) {
  const { state, dispatch } = useAppContext();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (state.user?.user_id) {
      fetchUserBookings();
    }
  }, [refreshTrigger, state.user?.user_id]);

  const fetchUserBookings = async () => {
    try {
      setLoading(true);
      setError(null);
      const bookings = await getUserBookings(state.user.user_id);
      dispatch({ type: "SET_BOOKINGS", payload: bookings });
    } catch (err) {
      setError("Failed to load your bookings. Please try again later.");
      console.error("Error fetching bookings:", err);
    } finally {
      setLoading(false);
    }
  };

  const upcomingBookings = useMemo(() => {
    if (!state.bookings) return [];
    
    const now = new Date();
    
    return state.bookings
      .filter(booking => new Date(booking.booking_date) > now)
      .sort((a, b) => new Date(a.booking_date) - new Date(b.booking_date));
  }, [state.bookings]);


  const getProviderById = (providerId) => {
    return state.providers.find((p) => p.id === providerId);
  };
  
  const handleBookingCancelled = (bookingId) => {
    dispatch({ type: "REMOVE_BOOKING", payload: bookingId });
  };

  if (loading) {
    return (
      <div className="booking-list-container">
        <h2 className="section-title">Your Upcoming Bookings</h2>
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className="booking-list-container">
      <h2 className="section-title">Your Upcoming Bookings</h2>

      {error && <ErrorMessage message={error} onRetry={fetchUserBookings} />}

      {!error && upcomingBookings.length === 0 && (
        <div className="no-bookings">
          <svg className="no-bookings-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          <p className="no-bookings-text">You have no upcoming bookings.</p>
          <p className="no-bookings-subtext">Use the form to book a new service.</p>
        </div>
      )}

      {!error && upcomingBookings.length > 0 && (
        <div className="bookings-list">
          {upcomingBookings.map((booking) => (
            <BookingCard 
              key={booking.id} 
              booking={booking} 
              provider={getProviderById(booking.provider)}
              onBookingCancelled={handleBookingCancelled}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default BookingList;