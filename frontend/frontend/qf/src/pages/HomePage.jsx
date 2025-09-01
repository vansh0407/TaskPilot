"use client"

import { useState, useEffect } from "react"
import { useNavigate, Link } from "react-router-dom"
import { useAppContext } from "../context/AppContext"
import { getServiceProviders, getRecommendations, searchProviders, getCategories } from "../services/api"
import HeroSection from "./HeroSection"
import FavoriteButton from "../components/FavoriteButton"
import WeatherRecommendations from "../components/WeatherRecommendations"
import { motion, AnimatePresence } from "framer-motion"
import "./HomePage.css"

// Loading Spinner with enhanced design
function LoadingSpinner({ size = "large" }) {
  const sizes = {
    small: "loading-spinner-small",
    medium: "loading-spinner-medium",
    large: "loading-spinner-large",
  }
  return (
    <div className="loading-spinner-container">
      <div className={`${sizes[size]}`} role="status">
        <span className="loading-spinner-hidden">Loading...</span>
      </div>
      <p className="loading-text">Finding the best services for you...</p>
    </div>
  )
}

// Enhanced Error Message
function ErrorMessage({ message, onRetry }) {
  return (
    <motion.div
      className="error-message-container"
      role="alert"
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div className="error-message-content">
        <i className="bi bi-exclamation-triangle-fill error-message-icon"></i>
        <span>{message}</span>
      </div>
      {onRetry && (
        <button onClick={onRetry} className="error-message-retry-btn">
          <i className="bi bi-arrow-clockwise"></i>
          Retry
        </button>
      )}
    </motion.div>
  )
}

function ServiceCard({ name, image, onClick }) {
  return (
    <motion.div
      className="service-card-container"
      whileHover={{ scale: 1.05 }}
      transition={{ duration: 0.3 }}
      onClick={onClick}
      style={{ cursor: "pointer" }}
    >
      <div className="service-card-image-wrapper">
        <img
          src={image || "/placeholder.svg"}
          alt={name}
          className="service-card-image"
        />
        <div className="service-card-overlay">
          <span className="service-card-overlay-text">Read More</span>
        </div>
      </div>
      <div className="service-card-body">
        <h5 className="service-card-title">{name}</h5>
      </div>
    </motion.div>
  )
}

function ProviderCard({ provider }) {
  const [isHovered, setIsHovered] = useState(false)
  return (
    <motion.div
      className="provider-card-container"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      whileHover={{ scale: 1.05 }}
      transition={{ duration: 0.3 }}
    >
      <img
        src={provider.image || "/placeholder.svg"}
        alt={provider.name}
        className="provider-card-image"
      />
      <div className="provider-card-body">
        <h5 className="provider-card-title">{provider.name}</h5>
        <p className="provider-card-service-type">{provider.service_type}</p>
        <p className="provider-card-experience">
          <small className="provider-card-experience-text">
            <i className="bi bi-award provider-card-experience-icon"></i>
            Experience: {provider.experience} years
          </small>
        </p>
      </div>
      <AnimatePresence>
        {isHovered && (
          <motion.div
            className="provider-card-hover-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <p className="provider-card-hover-text">{provider.bio}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

function ProviderCardSearch({ provider }) {
  return (
    <Link to={`/providers/${provider.id}`} className="provider-search-link">
      <div className="provider-search-card-container">
        <div className="provider-search-card-body">
          <div className="provider-search-header">
            <div>
              <h5 className="provider-search-title">{provider.name}</h5>
              <p className="provider-search-service-type">{provider.service_type}</p>
            </div>
            <FavoriteButton provider={provider} />
          </div>
          <div className="provider-search-rating">
            <div className="provider-search-stars">{renderStars(provider.rating)}</div>
            <span className="provider-search-rating-text">({provider.rating})</span>
          </div>
          <div className="provider-search-details">
            <span className="provider-search-price">₹{provider.price_per_hour}/hr</span>
            <span className="provider-search-availability">{provider.availability}</span>
          </div>
          <div className="provider-search-contact">
            <i className="bi bi-telephone provider-search-contact-icon"></i>
            {provider.contact}
          </div>
        </div>
      </div>
    </Link>
  )
}

function renderStars(rating) {
  const stars = []
  const fullStars = Math.floor(rating)
  const hasHalfStar = rating % 1 !== 0

  for (let i = 0; i < fullStars; i++) {
    stars.push(
      <span key={i} className="star-full">
        ★
      </span>,
    )
  }

  if (hasHalfStar) {
    stars.push(
      <span key="half" className="star-half">
        ☆
      </span>,
    )
  }

  const remainingStars = 5 - Math.ceil(rating)
  for (let i = 0; i < remainingStars; i++) {
    stars.push(
      <span key={`empty-${i}`} className="star-empty">
        ★
      </span>,
    )
  }

  return stars
}

function NewAndNoteworthySection() {
    const navigate = useNavigate();
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchCategories = async () => {
            try {
                setLoading(true);
                const data = await getCategories();
                setCategories(data);
            } catch (err)
 {
                setError("Failed to load categories.");
            } finally {
                setLoading(false);
            }
        };
        fetchCategories();
    }, []);

    if (loading) return <LoadingSpinner />;
    if (error) return <ErrorMessage message={error} />;

    return (
        <section className="new-noteworthy-section">
            <div className="new-noteworthy-container">
                <motion.div
                    initial={{ opacity: 0, y: 50 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5 }}
                    className="new-noteworthy-header"
                >
                    <h2 className="new-noteworthy-title">Our Services</h2>
                </motion.div>
                <div className="new-noteworthy-carousel">
                    {categories.map((category) => (
                        <ServiceCard
                            key={category.id}
                            name={category.name}
                            image={category.image || "/placeholder.svg"}
                            onClick={() => navigate(`/subcategories/${category.id}`)}
                        />
                    ))}
                </div>
            </div>
        </section>
    );
}

function HowItWorksSection() {
  const steps = [
    {
      icon: "bi-search",
      title: "Find Your Service",
      description: "Browse our wide range of services and find the expert you need for your job.",
    },
    {
      icon: "bi-calendar-check",
      title: "Book with Ease",
      description: "Select a convenient date and time, and book your service in just a few clicks.",
    },
    {
      icon: "bi-house-check",
      title: "Get the Job Done",
      description: "A trusted professional will arrive on time to complete the task to your satisfaction.",
    },
  ];

  return (
    <section className="how-it-works-section">
      <div className="how-it-works-container">
        <h2 className="how-it-works-title">How It Works</h2>
        <div className="how-it-works-grid">
          {steps.map((step, index) => (
            <div key={index} className="how-it-works-step">
              <div className="step-icon-wrapper">
                <i className={`bi ${step.icon}`}></i>
              </div>
              <h3 className="step-title">{step.title}</h3>
              <p className="step-description">{step.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function TestimonialsSection() {
  const testimonials = [
    {
      quote: "TaskPilot helped me find an excellent electrician in Satellite. The whole process was smooth and the service was top-notch. I'm very impressed!",
      author: "Priya S.",
      location: "Ahmedabad, Gujarat"
    },
    {
      quote: "I needed a trustworthy cleaning service for my flat in Vastrapur, and TaskPilot delivered. The team was punctual, professional, and did a fantastic job.",
      author: "Rajesh K.",
      location: "Ahmedabad, Gujarat"
    },
    {
      quote: "Booking a handyman through this app was a breeze. The professional who came to my home in Bopal was skilled and very efficient. Highly recommended!",
      author: "Aisha M.",
      location: "Ahmedabad, Gujarat"
    }
  ];

  return (
    <section className="testimonials-section">
      <div className="testimonials-container">
        <h2 className="testimonials-title">What Our Customers Say</h2>
        <div className="testimonials-grid">
          {testimonials.map((testimonial, index) => (
            <div key={index} className="testimonial-card">
              <p className="testimonial-quote">"{testimonial.quote}"</p>
              <p className="testimonial-author">- {testimonial.author}, {testimonial.location}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}


function HomePage() {
  const { state } = useAppContext();
  const [error, setError] = useState(null);

  const handleHeroSearch = (service) => {
    console.log("Search for:", service);
  };

  const navItems = [
    { path: "/", label: "Home" },
    { path: "/all-services", label: "All Services" },
    { path: "/providers", label: "Find Experts" },
    { path: "/favorites", label: "Saved Services" },
    { path: "/bookings", label: "Add to Cart" },
    { path: "/my-bookings", label: "Appointments" },
    { path: "/recommendations", label: "For You" },
  ];

  return (
    <div className="homepage-container">
      <HeroSection onSearch={handleHeroSearch} />
      <WeatherRecommendations />
      <NewAndNoteworthySection />
      
      {error && <ErrorMessage message={error} />}

      <HowItWorksSection />
      <TestimonialsSection />

      <footer className="footer-section">
        <div className="footer-container">
          <div className="footer-grid">
            <div className="footer-column">
              <h3 className="footer-heading">TaskPilot</h3>
              <p className="footer-about">Your one-stop solution for trusted home services. Connect with skilled professionals for any job, big or small.</p>
            </div>
            <div className="footer-column">
              <h3 className="footer-heading">Quick Links</h3>
              <ul className="footer-links">
                {navItems.map(item => (
                  <li key={item.path}><Link to={item.path}>{item.label}</Link></li>
                ))}
              </ul>
            </div>
            <div className="footer-column">
              <h3 className="footer-heading">Connect With Us</h3>
              <div className="footer-social-links">
                <a href=""><i className="bi bi-facebook"></i></a>
                <a href=""><i className="bi bi-twitter"></i></a>
                <a href=""><i className="bi bi-instagram"></i></a>
                <a href=""><i className="bi bi-linkedin"></i></a>
              </div>
            </div>
            <div className="footer-column">
              <h3 className="footer-heading">Contact Info</h3>
              <div className="footer-contact-item">
                <i className="bi bi-geo-alt"></i>
                <span>123 Service Lane, Worktown</span>
              </div>
              <div className="footer-contact-item">
                <i className="bi bi-envelope"></i>
                <span>support@taskpilot.com</span>
              </div>
              <div className="footer-contact-item">
                <i className="bi bi-telephone"></i>
                <span>(123) 456-7890</span>
              </div>
              <div className="footer-newsletter">
                <h4>Subscribe to our newsletter</h4>
                <div className="newsletter-form">
                  <input type="email" placeholder="Your email address" />
                  <button><i className="bi bi-arrow-right"></i></button>
                </div>
              </div>
            </div>
          </div>
          <div className="footer-bottom">
            <p>© 2025 TaskPilot. All rights reserved.</p>
            <div className="footer-legal">
              <a href="#">Privacy Policy</a>
              <a href="#">Terms of Service</a>
              <a href="#">Cookie Policy</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default HomePage;