"use client"

import { useState, useEffect } from "react";
import { useAppContext } from "../context/AppContext";
import { getUserProfile, updateUserProfile } from "../services/api";
import LoadingSpinner from "./LoadingSpinner";
import './UserProfileForm.css';

function UserProfileForm() {
  const { state, dispatch } = useAppContext();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    phone: '',
    address: '',
    city: '',
    zip_code: '',
    preferred_service_type: '',
    max_budget: '',
    preferred_availability: '',
  });

  useEffect(() => {
    const fetchProfile = async () => {
      if (!state.user?.user_id) {
        setLoading(false);
        return;
      }
      
      setError(null);
      setLoading(true);
      try {
        const profile = await getUserProfile(state.user.user_id);
        // Combine user data from global state with profile data
        setFormData({
          email: state.user.email || '',
          phone: profile.phone || '',
          address: profile.address || '',
          city: profile.city || '',
          zip_code: profile.zip_code || '',
          preferred_service_type: profile.preferred_service_type || '',
          max_budget: profile.max_budget || '',
          preferred_availability: profile.preferred_availability || '',
        });
      } catch (err) {
        setError("Failed to load your profile. Please try refreshing the page.");
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [state.user]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSuccess(false);
    try {
      const updatedProfile = await updateUserProfile(state.user.user_id, formData);
      // Dispatch the complete updated profile to the context
      dispatch({ type: "UPDATE_USER", payload: { ...state.user, ...updatedProfile } });
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      setError("Failed to update profile. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="form-loading"><LoadingSpinner /></div>;
  }

  return (
    <div className="profile-form-container">
      {error && <p className="form-error">{error}</p>}
      {success && <p className="form-success">Profile updated successfully!</p>}
      <form onSubmit={handleSubmit} className="profile-form">
        <div className="form-grid">
          <div className="input-group">
            <label htmlFor="email">Email</label>
            <input type="email" name="email" id="email" value={formData.email} onChange={handleInputChange} />
          </div>
          <div className="input-group">
            <label htmlFor="phone">Phone Number</label>
            <input type="tel" name="phone" id="phone" value={formData.phone} onChange={handleInputChange} />
          </div>
          <div className="input-group">
            <label htmlFor="address">Address</label>
            <input type="text" name="address" id="address" value={formData.address} onChange={handleInputChange} />
          </div>
          <div className="input-group">
            <label htmlFor="city">City</label>
            <input type="text" name="city" id="city" value={formData.city} onChange={handleInputChange} />
          </div>
          <div className="input-group">
            <label htmlFor="zip_code">Zip Code</label>
            <input type="text" name="zip_code" id="zip_code" value={formData.zip_code} onChange={handleInputChange} />
          </div>
        </div>
        <hr className="form-divider" />
        <h3 className="form-section-title">Service Preferences</h3>
        <div className="form-grid">
          <div className="input-group">
            <label htmlFor="preferred_service_type">Preferred Service</label>
            <select name="preferred_service_type" id="preferred_service_type" value={formData.preferred_service_type} onChange={handleInputChange}>
              <option value="">Select a service</option>
              <option value="electrician">Electrician</option>
              <option value="plumber">Plumber</option>
              <option value="cleaner">Cleaner</option>
              <option value="handyman">Handyman</option>
              <option value="painter">Painter</option>
              <option value="carpenter">Carpenter</option>
            </select>
          </div>
          <div className="input-group">
            <label htmlFor="max_budget">Max Budget (₹/hour)</label>
            <input type="number" name="max_budget" id="max_budget" value={formData.max_budget} onChange={handleInputChange} />
          </div>
          <div className="input-group">
            <label htmlFor="preferred_availability">Preferred Time</label>
            <select name="preferred_availability" id="preferred_availability" value={formData.preferred_availability} onChange={handleInputChange}>
              <option value="">Any time</option>
              <option value="mornings">Mornings</option>
              <option value="afternoons">Afternoons</option>
              <option value="evenings">Evenings</option>
            </select>
          </div>
        </div>
        <div className="form-actions">
          <button type="submit" className="save-button" disabled={saving}>
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default UserProfileForm;
