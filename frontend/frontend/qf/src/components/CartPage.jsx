"use client"

import { useState, useEffect } from "react";
import { useAppContext } from "../context/AppContext";
import { getCartItems, removeFromCart } from "../services/api";
import LoadingSpinner from "./LoadingSpinner";
import ErrorMessage from "./ErrorMessage";
import { useNavigate, Link } from "react-router-dom";
import './CartPage.css';

function CartPage() {
  const { state, dispatch, removeFromCart: contextRemoveFromCart } = useAppContext();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [itemToRemove, setItemToRemove] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchCartItems = async () => {
      if (!state.user?.user_id) {
        setError("You must be logged in to view your cart.");
        return;
      }
      setLoading(true);
      try {
        const cartItems = await getCartItems(state.user.user_id);
        dispatch({ type: "SET_CART", payload: cartItems });
      } catch (err) {
        setError(err.message || "Failed to fetch cart items");
      } finally {
        setLoading(false);
      }
    };
    fetchCartItems();
  }, [state.user, dispatch]);

  const handleRemoveClick = (cartId) => {
    setItemToRemove(cartId);
    setShowConfirmation(true);
  };

  const handleConfirmRemove = async () => {
    if (itemToRemove) {
      setLoading(true);
      setError(null);
      try {
        await removeFromCart(itemToRemove);
        contextRemoveFromCart(itemToRemove);
      } catch (err) {
        setError(err.message || "Failed to remove from cart");
      } finally {
        setLoading(false);
        setShowConfirmation(false);
        setItemToRemove(null);
      }
    }
  };

  const calculateTotal = () => {
    return state.cart.reduce((total, item) => {
      const price = item.provider ? parseFloat(item.provider.price_per_hour) : 0;
      return total + (isNaN(price) ? 0 : price);
    }, 0).toFixed(2);
  };

  const handleProceedToPayment = () => {
    if (!state.user) {
      setError("You must be logged in to proceed.");
      return;
    }
    if (state.cart.length === 0 || state.cart.some(item => !item || !item.provider)) {
      setError("Your cart contains invalid items.");
      return;
    }
    navigate("/payment", { state: { total: calculateTotal(), cartItems: state.cart } });
  };

  return (
    <div className="cart-page-container">
      <h2>Your Cart</h2>
      {error && <ErrorMessage message={error} />}
      {loading && <LoadingSpinner />}
      {!loading && state.cart.length === 0 ? (
        <div className="empty-cart-message">
          <h3>Your cart is empty</h3>
          <p>Looks like you haven't added any services to your cart yet.</p>
          <Link to="/providers" className="proceed-button">Start Browsing</Link>
        </div>
      ) : (
        <div className="cart-content">
          <div className="cart-items-list">
            {state.cart.map((item, index) => (
              item && item.provider ? (
                <div key={item.id || index} className="cart-item">
                  <img src={item.provider.avatar || 'https://via.placeholder.com/100'} alt={item.provider.name} className="provider-image" />
                  <div className="item-details">
                    <h3>{item.provider.name} - {item.provider.service_type}</h3>
                    <p><strong>Price:</strong> ₹{parseFloat(item.provider.price_per_hour).toFixed(2)}/hr (Assumed 1 hour)</p>
                    <p><strong>Date:</strong> {item.booking_date ? new Date(item.booking_date).toLocaleString() : 'Invalid Date'}</p>
                    <p><strong>Notes:</strong> {item.notes || "None"}</p>
                  </div>
                  <div className="item-actions">
                    <button
                      onClick={() => handleRemoveClick(item.id)}
                      disabled={loading || !item.id}
                      className="remove-button"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ) : (
                <div key={index} className="cart-item">
                  <p>Invalid cart item (ID: {item?.provider_id || 'Unknown'})</p>
                </div>
              )
            ))}
          </div>
          <aside className="cart-summary">
            <h3>Order Summary</h3>
            <ul>
              {state.cart.map((item, index) => (
                item && item.provider && (
                  <li key={item.id || index}>
                    <span>{item.provider.name}</span>
                    <span>₹{parseFloat(item.provider.price_per_hour).toFixed(2)}</span>
                  </li>
                )
              ))}
            </ul>
            <hr />
            <p className="total-amount">
              <span>Total</span>
              <span>₹{calculateTotal()}</span>
            </p>
            <button
              onClick={handleProceedToPayment}
              disabled={loading || state.cart.length === 0 || state.cart.some(item => !item || !item.provider)}
              className="proceed-button"
            >
              {loading ? <LoadingSpinner size="small" /> : "Proceed to Payment"}
            </button>
            <button
              onClick={() => navigate('/providers')}
              className="continue-shopping-button"
            >
              Continue Shopping
            </button>
          </aside>
        </div>
      )}

      {showConfirmation && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full flex items-center justify-center">
          <div className="p-8 border w-96 shadow-lg rounded-md bg-white">
            <div className="text-center">
              <h3 className="text-2xl font-bold text-gray-900">Confirm Removal</h3>
              <p className="mt-2 text-sm text-gray-500">Are you sure you want to remove this item from your cart?</p>
              <div className="flex justify-center mt-4 space-x-4">
                <button
                  onClick={() => setShowConfirmation(false)}
                  className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300"
                >
                  Cancel
                </button>
                <button
                  onClick={handleConfirmRemove}
                  className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
                >
                  Remove
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default CartPage;