"use client"

import { useState } from "react";
import { useAppContext } from "../context/AppContext";
import { Link, useNavigate } from "react-router-dom";
import UserProfileForm from "../components/UserProfileForm";
import "./ProfilePage.css";

function ProfilePage() {
  const { state, dispatch } = useAppContext();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("profile");

  const handleLogout = () => {
    dispatch({ type: "LOGOUT" });
    localStorage.removeItem("authToken");
    localStorage.removeItem("user");
    navigate("/login");
  };

  if (!state.user) {
    return (
      <div className="profile-container">
        <div className="profile-card empty-profile">
          <h2>Please Log In</h2>
          <p>You need to be logged in to view your profile.</p>
          <Link to="/login" className="profile-login-button">
            Go to Login
          </Link>
        </div>
      </div>
    );
  }

  const renderContent = () => {
    switch (activeTab) {
      case "profile":
        return (
          <div>
            <UserProfileForm />
            <button
              onClick={handleLogout}
              className="w-full mt-4 px-4 py-2 bg-red-500 text-white rounded-lg font-medium hover:bg-red-600 transition-colors duration-200"
            >
              Logout
            </button>
          </div>
        );
      case "activity":
        return (
          <div className="activity-content">
            <div className="stats-grid">
              <div className="stat-item">
                <div className="stat-value blue-stat">{state.bookings.length}</div>
                <div className="stat-label">Total Bookings</div>
              </div>
              <div className="stat-item">
                <div className="stat-value red-stat">{state.favorites.length}</div>
                <div className="stat-label">Favorite Providers</div>
              </div>
              <div className="stat-item">
                <div className="stat-value green-stat">
                  {state.bookings.filter((b) => b.status === "Completed").length}
                </div>
                <div className="stat-label">Completed Services</div>
              </div>
            </div>
          </div>
        );
      default:
        return (
          <div>
            <UserProfileForm />
            <button
              onClick={handleLogout}
              className="w-full mt-4 px-4 py-2 bg-red-500 text-white rounded-lg font-medium hover:bg-red-600 transition-colors duration-200"
            >
              Logout
            </button>
          </div>
        );
    }
  };

  return (
    <div className="profile-container">
      <div className="profile-header">
        <h1 className="profile-title">Your Account</h1>
        <p className="profile-subtitle">Manage your profile, preferences, and activity.</p>
      </div>

      <div className="profile-card">
        <div className="tab-navigation">
          <button
            onClick={() => setActiveTab("profile")}
            className={`tab-button ${activeTab === "profile" ? "active" : ""}`}
          >
            Profile & Preferences
          </button>
          <button
            onClick={() => setActiveTab("activity")}
            className={`tab-button ${activeTab === "activity" ? "active" : ""}`}
          >
            Activity Summary
          </button>
        </div>
        <div className="tab-content">
          {renderContent()}
        </div>
      </div>
    </div>
  );
}

export default ProfilePage;