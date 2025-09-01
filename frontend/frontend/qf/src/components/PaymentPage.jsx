// PaymentPage.jsx (New file)
"use client"

import { useState } from "react";
import { useAppContext } from "../context/AppContext";
import { confirmCart } from "../services/api";
import LoadingSpinner from "./LoadingSpinner";
import ErrorMessage from "./ErrorMessage";
import { useNavigate, useLocation } from "react-router-dom";
import './PaymentPage.css';

function PaymentPage() {
  const { state, dispatch } = useAppContext();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { total } = location.state || { total: 0 };

  const handlePayment = async (method) => {
    if (!state.user?.user_id) {
      setError("You must be logged in to confirm payment.");
      return;
    }
    setLoading(true);
    setError(null);
    setSuccess(false);

    try {
      const response = await confirmCart(state.user.user_id, method);
      dispatch({ type: "CLEAR_CART" });
      dispatch({ type: "SET_BOOKINGS", payload: response.bookings });
      setSuccess(true);
      setTimeout(() => navigate("/bookings"), 2000);
    } catch (err) {
      setError(err.message || "Failed to process payment");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="payment-page-container">
      <h2>Payment</h2>
      {success && (
        <div className="success-message">
          <p className="success-text">Payment processed successfully! Redirecting to bookings...</p>
        </div>
      )}
      {error && <ErrorMessage message={error} />}
      {loading && <LoadingSpinner />}
      <div className="payment-summary">
        <p>Total Amount: ₹{total}</p>
      </div>
      <div className="payment-options">
        <button
          onClick={() => handlePayment('After Service')}
          disabled={loading}
          className="payment-button after-service"
        >
          Pay After Service
        </button>
        <button
          onClick={() => handlePayment('Paytm')}
          disabled={loading}
          className="payment-button paytm"
        >
          Pay with Paytm
        </button>
        <button
          onClick={() => handlePayment('GPay')}
          disabled={loading}
          className="payment-button gpay"
        >
          Pay with GPay
        </button>
      </div>
    </div>
  );
}

export default PaymentPage;