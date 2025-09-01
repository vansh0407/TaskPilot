"use client"

import { useState, useEffect, useMemo, useCallback } from "react"; 
import { Link } from "react-router-dom";
import { useAppContext } from "../context/AppContext";
import { getUserBookings } from "../services/api";
import BookingCard from "../components/BookingCard";
import LoadingSpinner from "../components/LoadingSpinner";
import ErrorMessage from "../components/ErrorMessage";
import "./MyBookingsPage.css";

function MyBookingsPage() {
  const { state, dispatch } = useAppContext();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const fetchUserBookings = useCallback(async () => {
    if (!state.user?.user_id) {
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      setError(null);
      const bookings = await getUserBookings(state.user.user_id);
      dispatch({ type: "SET_BOOKINGS", payload: bookings });
    } catch (err) {
      setError("Failed to load your bookings. Please try again later.");
    } finally {
      setLoading(false);
    }
  }, [state.user?.user_id, dispatch]);

  useEffect(() => {
    fetchUserBookings();
  }, [fetchUserBookings]);

  const { upcomingBookings, pastBookings } = useMemo(() => {
    if (!state.bookings) return { upcomingBookings: [], pastBookings: [] };
    
    const now = new Date();
    let upcoming = [];
    const past = [];

    state.bookings.forEach(booking => {
      if (new Date(booking.booking_date) > now) {
        upcoming.push(booking);
      } else {
        past.push(booking);
      }
    });

    if (startDate && endDate) {
        const start = new Date(startDate);
        const end = new Date(endDate);
        upcoming = upcoming.filter(booking => {
            const bookingDate = new Date(booking.booking_date);
            return bookingDate >= start && bookingDate <= end;
        });
    }

    return {
      upcomingBookings: upcoming.sort((a, b) => new Date(a.booking_date) - new Date(b.booking_date)),
      pastBookings: past.sort((a, b) => new Date(b.booking_date) - new Date(a.booking_date)),
    };
  }, [state.bookings, startDate, endDate]);

  const totalExpenses = useMemo(() => {
    return upcomingBookings.reduce((total, booking) => {
        const price = parseFloat(booking.price_per_hour);
        return total + (isNaN(price) ? 0 : price);
    }, 0);
  }, [upcomingBookings]);

  const handleBookingCancelled = (bookingId) => {
    dispatch({ type: "REMOVE_BOOKING", payload: bookingId });
  };

  if (!state.user) {
    return (
      <div className="my-bookings-container">
        <div className="empty-state">
          <h2>Please Log In</h2>
          <p>You need to be logged in to view your booking history.</p>
          <Link to="/login" className="action-button">Go to Login</Link>
        </div>
      </div>
    );
  }
  
  if (loading) {
    return (
      <div className="my-bookings-container">
        <LoadingSpinner size="large" />
      </div>
    );
  }

  return (
    <div className="my-bookings-container">
      <div className="page-header">
        <h1>My Bookings</h1>
        <p>Manage your upcoming appointments and view your booking history.</p>
      </div>
      
      {error && <ErrorMessage message={error} onRetry={fetchUserBookings} />}

      {!error && (
        <div className="bookings-layout">
          <section className="bookings-section">
            <h2 className="section-title">Upcoming</h2>
            <div className="date-filter">
                <div className="filter-input">
                    <label htmlFor="start-date">Start Date:</label>
                    <input type="date" id="start-date" value={startDate} onChange={e => setStartDate(e.target.value)} />
                </div>
                <div className="filter-input">
                    <label htmlFor="end-date">End Date:</label>
                    <input type="date" id="end-date" value={endDate} onChange={e => setEndDate(e.target.value)} />
                </div>
            </div>
            {startDate && endDate && (
                <div className="total-expenses">
                    <h3>Total Expenses: ₹{totalExpenses.toFixed(2)}</h3>
                </div>
            )}
            {upcomingBookings.length > 0 ? (
              <div className="bookings-grid">
                {upcomingBookings.map((booking) => (
                  <BookingCard 
                    key={booking.id} 
                    booking={booking} 
                    provider={booking.provider_details}
                    onBookingCancelled={handleBookingCancelled}
                  />
                ))}
              </div>
            ) : (
              <p className="no-bookings-message">You have no upcoming bookings in the selected date range.</p>
            )}
          </section>

          <section className="bookings-section">
            <h2 className="section-title">Past</h2>
            {pastBookings.length > 0 ? (
              <div className="bookings-grid">
                {pastBookings.map((booking) => (
                  <BookingCard 
                    key={booking.id} 
                    booking={booking} 
                    provider={booking.provider_details}
                  />
                ))}
              </div>
            ) : (
              <p className="no-bookings-message">You have no past bookings yet.</p>
            )}
          </section>
        </div>
      )}
    </div>
  );
}

export default MyBookingsPage;