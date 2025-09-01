import { useLocation, Link } from "react-router-dom";
import { useAppContext } from "../context/AppContext";
import BookingForm from "../components/BookingForm";
import "./BookingPage.css";

function BookingPage() {
  const location = useLocation();
  const { state, dispatch } = useAppContext();

  const selectedProvider = location.state?.selectedProvider;

  const handleBookingCreated = (newBooking) => {
    dispatch({ type: "ADD_BOOKING", payload: newBooking });
  };

  if (!state.user) {
    return (
      <div className="booking-container">
        <div className="empty-booking-prompt">
          <div className="prompt-icon">
            <i className="fas fa-calendar-plus"></i>
          </div>
          <h2>Schedule Your Service</h2>
          <p>Log in to book appointments with our trusted service providers</p>
          <Link to="/login" className="action-button">
            <i className="fas fa-sign-in-alt"></i>
            Sign In to Continue
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="booking-container">
      <BookingForm
        selectedProvider={selectedProvider}
        onCartItemAdded={handleBookingCreated}
      />
    </div>
  );
}

export default BookingPage;