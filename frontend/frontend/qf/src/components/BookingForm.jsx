"use client";

import { useState, useEffect } from "react";
import { useAppContext } from "../context/AppContext";
import { addToCart as apiAddToCart } from "../services/api";
import { useNavigate } from "react-router-dom";
import LoadingSpinner from "./LoadingSpinner";
import ErrorMessage from "./ErrorMessage";
import "./BookingForm.css";

function BookingForm({ selectedProvider, onCartItemAdded }) {
  const { state, addToCart: contextAddToCart } = useAppContext();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);

  const [formData, setFormData] = useState({
    provider_id: selectedProvider?.id || "",
    user_id: state.user?.user_id || "",
    user_name: state.user?.username || "",
    user_email: state.user?.email || "",
    booking_date: "",
    duration: 1, // Default duration
    notes: "",
  });

  useEffect(() => {
    if (selectedProvider) {
      setFormData((prev) => ({ ...prev, provider_id: selectedProvider.id }));
    }
  }, [selectedProvider]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    if (name === "duration" && (value > 3 || value < 1)) {
      return;
    }
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const nextStep = () => {
    if (currentStep === 1 && !formData.provider_id) {
      setError("Please select a service provider.");
      return;
    }
    if (currentStep === 2 && !formData.booking_date) {
      setError("Please select a date and time.");
      return;
    }
    setError(null);
    setCurrentStep((prev) => prev + 1);
  };

  const prevStep = () => {
    setCurrentStep((prev) => prev - 1);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    if (!state.user || !state.user.user_id) {
      setError("You must be logged in to add to cart.");
      return;
    }

    setLoading(true);

    try {
      const cartData = {
        provider_id: Number.parseInt(formData.provider_id),
        user_id: formData.user_id,
        user_name: formData.user_name,
        user_email: formData.user_email,
        booking_date: new Date(formData.booking_date).toISOString(),
        notes: formData.notes || "",
      };

      const response = await apiAddToCart(cartData);
      const newCartItem = response?.data;

      setSuccess(true);
      contextAddToCart(newCartItem);
      if (onCartItemAdded) {
        onCartItemAdded(newCartItem);
      }

      setTimeout(() => {
        navigate("/cart");
      }, 1500);
    } catch (err) {
      const errorMessage =
        err.response?.data?.error || err.message || "Failed to add to cart";
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };
  
  const getMinDateTime = () => {
    const now = new Date();
    now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
    return now.toISOString().slice(0, 16);
  };


  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="form-step">
            <h3 className="step-title">Select a Provider</h3>
            <div className="form-group">
              <label className="form-label">Service Provider *</label>
              <div className="select-wrapper">
                <select
                  name="provider_id"
                  value={formData.provider_id}
                  onChange={handleInputChange}
                  required
                  className="form-input"
                >
                  <option value="">Select a provider</option>
                  {state.providers.map((provider) => (
                    <option key={provider.id} value={provider.id}>
                      {provider.name} - {provider.service_type} (₹
                      {provider.price_per_hour}/hr)
                    </option>
                  ))}
                </select>
                <div className="select-arrow">▼</div>
              </div>
            </div>
          </div>
        );
      case 2:
        return (
          <div className="form-step">
            <h3 className="step-title">Schedule</h3>
            <div className="form-group">
              <label className="form-label">Booking Date & Time *</label>
              <input
                type="datetime-local"
                name="booking_date"
                value={formData.booking_date}
                onChange={handleInputChange}
                required
                className="form-input"
                min={getMinDateTime()}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Duration (hours)</label>
              <input
                type="number"
                name="duration"
                value={formData.duration}
                onChange={handleInputChange}
                min="1"
                max="3"
                className="form-input"
              />
            </div>
          </div>
        );
      case 3:
        const provider = state.providers.find(
          (p) => p.id === Number.parseInt(formData.provider_id)
        );
        const total = provider
          ? (provider.price_per_hour * formData.duration).toFixed(2)
          : "0.00";
        return (
          <div className="form-step">
            <h3 className="step-title">Review & Confirm</h3>
            <div className="booking-summary">
              <h4>Booking Summary</h4>
              <p>
                <strong>Provider:</strong> {provider?.name}
              </p>
              <p>
                <strong>Service:</strong> {provider?.service_type}
              </p>
              <p>
                <strong>Date:</strong>{" "}
                {new Date(formData.booking_date).toLocaleString()}
              </p>
              <p>
                <strong>Duration:</strong> {formData.duration} hour(s)
              </p>
              <p className="total">
                <strong>Total:</strong> ₹{total}
              </p>
            </div>
            <div className="form-group">
              <label className="form-label">Your Email *</label>
              <input
                type="email"
                name="user_email"
                value={formData.user_email}
                onChange={handleInputChange}
                placeholder="Enter your email"
                required
                className="form-input"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Additional Notes</label>
              <textarea
                name="notes"
                value={formData.notes}
                onChange={handleInputChange}
                rows={3}
                placeholder="Any special requirements..."
                className="form-input"
              />
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="booking-form-container">
      <div className="progress-bar">
        <div
          className="progress"
          style={{ width: `${((currentStep - 1) / 2) * 100}%` }}
        ></div>
      </div>
      <div className="form-header">
        <h2 className="form-title">Schedule Your Service</h2>
      </div>

      {success && (
        <div className="success-message">
          <p className="success-text">
            Added to cart successfully! Redirecting...
          </p>
        </div>
      )}

      {error && <ErrorMessage message={error} />}

      <form onSubmit={handleSubmit} className="booking-form">
        {renderStep()}
        <div className="form-navigation">
          {currentStep > 1 && (
            <button
              type="button"
              onClick={prevStep}
              className="nav-button prev-button"
            >
              Previous
            </button>
          )}
          {currentStep < 3 ? (
            <button
              type="button"
              onClick={nextStep}
              className="nav-button next-button"
            >
              Next
            </button>
          ) : (
            <button
              type="submit"
              disabled={loading || !state.user}
              className="submit-button"
            >
              {loading ? <LoadingSpinner size="small" /> : "Add to Cart"}
            </button>
          )}
        </div>
      </form>
    </div>
  );
}

export default BookingForm;