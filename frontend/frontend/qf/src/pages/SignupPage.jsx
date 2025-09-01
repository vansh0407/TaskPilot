import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { signup } from '../services/api';
import './AuthPage.css';

function SignupPage() {
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    email: '',
    city: '',
    zip_code: '',
    preferred_service_type: '',
  });
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await signup(formData);
      navigate('/login', { state: { success: 'Registration successful! Please log in.' } });
    } catch (err) {
      const errorMessage = err.message || 'Failed to sign up. Please try again.';
      // Check if the error message indicates that the user already exists.
      if (errorMessage.toLowerCase().includes('already exists')) {
        setError(
          <>
            An account with this username or email already exists.{" "}
            <Link to="/login" className="font-bold underline text-blue-600 hover:text-blue-800">
              Log in instead.
            </Link>
          </>
        );
      } else {
        setError(errorMessage);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h1 className="auth-title">Create Your Account</h1>
        <p className="auth-subtitle">Join ServiceHub to find the best local services.</p>
        <form onSubmit={handleSubmit} className="auth-form">
          {error && <p className="error-message">{error}</p>}
          <div className="input-group">
            <label htmlFor="username">Username</label>
            <input
              type="text"
              id="username"
              name="username"
              value={formData.username}
              onChange={handleInputChange}
              required
            />
          </div>
          <div className="input-group">
            <label htmlFor="email">Email</label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleInputChange}
              required
            />
          </div>
          <div className="input-group">
            <label htmlFor="password">Password</label>
            <input
              type="password"
              id="password"
              name="password"
              value={formData.password}
              onChange={handleInputChange}
              required
            />
          </div>
          <div className="input-group">
            <label htmlFor="city">City</label>
            <input
              type="text"
              id="city"
              name="city"
              value={formData.city}
              onChange={handleInputChange}
            />
          </div>
          <div className="input-group">
            <label htmlFor="zip_code">Pincode</label>
            <input
              type="text"
              id="zip_code"
              name="zip_code"
              value={formData.zip_code}
              onChange={handleInputChange}
            />
          </div>
          <div className="input-group">
            <label htmlFor="preferred_service_type">Preferred Service</label>
            <select
              id="preferred_service_type"
              name="preferred_service_type"
              value={formData.preferred_service_type}
              onChange={handleInputChange}
            >
              <option value="">Select a service</option>
              <option value="electrician">Electrician</option>
              <option value="plumber">Plumber</option>
              <option value="cleaner">Cleaner</option>
              <option value="handyman">Handyman</option>
              <option value="painter">Painter</option>
              <option value="carpenter">Carpenter</option>
            </select>
          </div>
          <button type="submit" className="auth-button" disabled={loading}>
            {loading ? 'Creating account...' : 'Sign Up'}
          </button>
        </form>
        <p className="auth-switch">
          Already have an account? <Link to="/login">Log in</Link>
        </p>
      </div>
    </div>
  );
}

export default SignupPage;
