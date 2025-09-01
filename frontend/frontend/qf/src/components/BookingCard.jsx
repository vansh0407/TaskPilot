"use client"

import { useState } from 'react';
import { cancelBooking } from '../services/api';
import './BookingCard.css';

function BookingCard({ booking, provider, onBookingCancelled }) {
  const [isCancelling, setIsCancelling] = useState(false);
  const [error, setError] = useState(null);

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case "confirmed": return "status-confirmed";
      case "pending": return "status-pending";
      case "cancelled": return "status-cancelled";
      case "completed": return "status-completed";
      default: return "status-default";
    }
  };

  const handleCancelBooking = async () => {
    if (window.confirm("Are you sure you want to cancel this booking?")) {
      setIsCancelling(true);
      setError(null);
      try {
        await cancelBooking(booking.id);
        if (onBookingCancelled) {
          onBookingCancelled(booking.id);
        }
      } catch (err) {
        setError("Failed to cancel booking. Please try again.");
      } finally {
        setIsCancelling(false);
      }
    }
  };

  const isUpcoming = new Date(booking.booking_date) > new Date();

  return (
    <div className="booking-card">
      <div className="card-header">
        <div>
          <h3 className="provider-name">{provider?.name || `Provider #${booking.provider}`}</h3>
          <p className="service-type">{provider?.service_type || "Service"}</p>
        </div>
        <span className={`status-badge ${getStatusColor(booking.status)}`}>
          {booking.status || "Pending"}
        </span>
      </div>

      <div className="card-details">
        <div className="detail-item">
          <p><strong>Date:</strong> {formatDate(booking.booking_date)}</p>
        </div>
        <div className="detail-item">
          <p><strong>Notes:</strong> {booking.notes || "None"}</p>
        </div>
      </div>

      {isUpcoming && booking.status?.toLowerCase() === 'pending' && (
        <div className="card-actions">
          <button
            onClick={handleCancelBooking}
            disabled={isCancelling}
            className="action-button cancel-button"
          >
            {isCancelling ? "Cancelling..." : "Cancel Booking"}
          </button>
        </div>
      )}
      {error && <p className="error-text">{error}</p>}
    </div>
  );
}

export default BookingCard;