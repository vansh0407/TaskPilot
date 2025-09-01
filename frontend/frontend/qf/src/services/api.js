// src/services/api.js
import axios from "axios";

const API_BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:8000/api/";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 30000, // Increased from 15000 to 30000
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("authToken");
    if (token) {
      config.headers.Authorization = `Token ${token}`;
    }
    console.log("API Request:", JSON.stringify({
      url: config.url,
      method: config.method,
      data: config.data,
      headers: config.headers,
    }, null, 2));
    return config;
  },
  (error) => {
    console.error("Request error:", JSON.stringify(error, null, 2));
    return Promise.reject(error);
  }
);

api.interceptors.response.use(
  (response) => {
    console.log("API Response:", JSON.stringify({
      url: response.config.url,
      status: response.status,
      data: response.data,
    }, null, 2));
    return response;
  },
  (error) => {
    const errorDetails = {
      message: error.message,
      response: error.response ? {
        status: error.response.status,
        data: error.response.data,
        headers: error.response.headers,
      } : null,
      code: error.code,
    };
    console.error("API Response error:", JSON.stringify(errorDetails, null, 2));
    if (error.response?.status === 401) {
      localStorage.removeItem("authToken");
      localStorage.removeItem("user");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

const retryRequest = async (apiFunction, ...args) => {
  const maxRetries = 2;
  let lastError;
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      const response = await apiFunction(...args);
      return response;
    } catch (err) {
      lastError = err;
      console.error(`API Attempt ${attempt} failed:`, JSON.stringify({
        message: err.message,
        response: err.response?.data,
        status: err.response?.status,
      }, null, 2));
      if (err.response?.status === 429 || err.code === "ECONNABORTED") {
        await new Promise((resolve) => setTimeout(resolve, 1000 * attempt));
        continue;
      }
      break;
    }
  }
  throw lastError;
};

export const login = async (credentials) => {
  try {
    const response = await api.post('/login/', credentials);
    return response.data;
  } catch (err) {
    throw new Error(err.response?.data?.error || 'Login failed');
  }
};

export const signup = async (userData) => {
  try {
    const response = await api.post('/register/', userData);
    return response.data;
  } catch (err) {
    const errorMsg = err.response?.data?.username?.[0] || 'Signup failed';
    throw new Error(errorMsg);
  }
};

export const getServiceProviders = async () => {
  try {
    const response = await retryRequest(() => api.get("/service-providers/"));
    return Array.isArray(response.data) ? response.data : [];
  } catch (err) {
    console.error("Failed to fetch service providers:", JSON.stringify(err.message, null, 2));
    return [];
  }
};

export const getServiceProvider = async (id) => {
  try {
    const response = await retryRequest(() => api.get(`/service-providers/${id}/`));
    return response.data;
  } catch (err) {
    throw new Error(err.response?.data?.error || err.message || "Failed to fetch provider details");
  }
};

export const getProviderLocations = async () => {
  try {
    const response = await retryRequest(() => api.get('/provider-locations/'));
    return response.data;
  } catch (error) {
    console.error('Error fetching provider locations:', error);
    throw error;
  }
};

export const createBooking = async (bookingData) => {
  try {
    const response = await retryRequest(() => api.post("/bookings/", bookingData));
    return response.data;
  } catch (err) {
    throw new Error(err.response?.data?.error || err.message || "Failed to create booking");
  }
};

export const getUserBookings = async (userId) => {
  try {
    const response = await retryRequest(() => api.get(`/bookings/?user_id=${userId}`));
    return Array.isArray(response.data) ? response.data : [];
  } catch (err) {
    console.error("Failed to fetch bookings:", JSON.stringify(err.message, null, 2));
    return [];
  }
};

export const cancelBooking = async (bookingId) => {
  try {
    const response = await retryRequest(() => api.delete(`/bookings/${bookingId}/`));
    return response.data;
  } catch (err) {
    throw new Error(err.response?.data?.error || err.message || "Failed to cancel booking");
  }
};

export const getUserProfile = async (userId) => {
  try {
    const response = await retryRequest(() => api.get(`/user-profiles/${userId}/`));
    return response.data;
  } catch (err) {
    throw new Error(err.response?.data?.error || err.message || "Failed to fetch user profile");
  }
};

export const updateUserProfile = async (userId, profileData) => {
  try {
    const response = await retryRequest(() => api.put(`/user-profiles/${userId}/`, profileData));
    return response.data;
  } catch (err) {
    throw new Error(err.response?.data?.error || err.message || "Failed to update user profile");
  }
};

export const updateUserLocation = async (userId, locationData) => {
  try {
    const response = await retryRequest(() => api.patch(`/user-location/${userId}/`, locationData));
    return response.data;
  } catch (err) {
    console.error('Error updating user location:', err);
    throw new Error(err.response?.data?.error || err.message || "Failed to update user location");
  }
};

export const getUserFavorites = async (userId) => {
  try {
    const response = await retryRequest(() => api.get(`/favorites/?user=${userId}`));
    return Array.isArray(response.data) ? response.data : [];
  } catch (err) {
    console.error("Failed to fetch favorites:", JSON.stringify(err.message, null, 2));
    return [];
  }
};

export const addFavorite = async (favoriteData) => {
  try {
    const response = await retryRequest(() => api.post("/favorites/", favoriteData));
    return response.data;
  } catch (err) {
    throw new Error(err.response?.data?.error || err.message || "Failed to add favorite");
  }
};

export const removeFavorite = async (providerId, userId) => {
  try {
    const response = await retryRequest(() => api.delete(`/favorites/${providerId}/?user=${userId}`));
    return response.data;
  } catch (err) {
    throw new Error(err.response?.data?.error || err.message || "Failed to remove favorite");
  }
};

// --- THIS IS THE CORRECTED FUNCTION ---
export const getRecommendations = async (userId, serviceType = "") => {
  try {
    // We build the URL with the required user_id parameter
    let url = `/recommend/?user_id=${userId}`;
    // If a serviceType is provided, we add it as another parameter
    if (serviceType) {
      url += `&service_type=${serviceType}`;
    }
    const response = await retryRequest(() => api.get(url));
    return Array.isArray(response.data) ? response.data : [];
  } catch (err) {
    console.error("Failed to fetch recommendations:", JSON.stringify(err.message, null, 2));
    return [];
  }
};
// ------------------------------------

export const searchProviders = async (searchParams) => {
  try {
    const params = new URLSearchParams();
    Object.entries(searchParams).forEach(([key, value]) => {
      if (value && value.trim() !== '') {
        params.append(key, value.trim());
      }
    });
    const queryString = params.toString();
    console.log('Search Providers Query:', {
      url: `${API_BASE_URL}service-providers/?${queryString}`,
      params: Object.fromEntries(params)
    });
    const response = await retryRequest(() => api.get(`/service-providers/?${queryString}`));
    return Array.isArray(response.data) ? response.data : [];
  } catch (err) {
    console.error('Search Providers Error:', JSON.stringify({
      message: err.message,
      response: err.response?.data,
      status: err.response?.status
    }, null, 2));
    return [];
  }
};

export const getUserUpcomingBookings = async (userId) => {
  try {
    const response = await retryRequest(() =>
      api.get(`/bookings/?user_id=${encodeURIComponent(userId)}`)
    );
    return Array.isArray(response.data) ? response.data.filter(
      booking =>
        booking.status !== "completed" &&
        booking.status !== "cancelled" &&
        new Date(booking.booking_date) > new Date()
    ) : [];
  } catch (err) {
    console.error("Failed to fetch bookings:", JSON.stringify(err.message, null, 2));
    return [];
  }
};

export const addToCart = async (cartData) => {
  try {
    console.log("Sending addToCart request with data:", JSON.stringify(cartData, null, 2));
    const response = await retryRequest(() => api.post("/cart/", cartData));
    console.log("addToCart response:", JSON.stringify(response.data, null, 2));
    if (!response.data) {
      throw new Error("Received empty response from addToCart API");
    }
    if (!response.data.provider) {
      throw new Error(`Received cart item is missing provider data: ${JSON.stringify(response.data, null, 2)}`);
    }
    return response; // Return the full response object
  } catch (err) {
    console.error("addToCart failed:", JSON.stringify({
      message: err.message,
      response: err.response?.data,
      status: err.response?.status,
    }, null, 2));
    throw err; // Re-throw to allow caller to handle
  }
};

export const getProviderAnalytics = async (providerId) => {
  try {
    const response = await api.get(`/provider-analytics/${providerId}/`);
    return response.data;
  } catch (err) {
    if (err.response?.status === 404) {
      return null; // No analytics found
    }
    throw new Error(err.message || "Failed to fetch provider analytics");
  }
};

export const getCartItems = async (userId) => {
  try {
    console.log("Fetching cart items for user_id:", userId);
    const response = await retryRequest(() => api.get(`/cart/?user_id=${userId}`));
    console.log("getCartItems response:", JSON.stringify(response.data, null, 2));
    if (!Array.isArray(response.data)) {
      throw new Error("Invalid cart data: Expected an array");
    }
    return response.data;
  } catch (err) {
    console.error("Failed to fetch cart items:", JSON.stringify({
      message: err.message,
      response: err.response?.data,
      status: err.response?.status,
    }, null, 2));
    return [];
  }
};

export const removeFromCart = async (cartId) => {
  try {
    const response = await retryRequest(() => api.delete(`/cart/${cartId}/`));
    return response.data;
  } catch (err) {
    throw new Error(err.response?.data?.error || err.message || "Failed to remove from cart");
  }
};

export const confirmCart = async (userId, paymentMethod) => {
  try {
    const response = await retryRequest(() => api.post("/cart/confirm/", { user_id: userId, payment_method: paymentMethod }));
    return response.data;
  } catch (err) {
    throw new Error(err.response?.data?.error || "Failed to confirm cart");
  }
};

export const getCategories = async () => {
  try {
    const response = await api.get('/categories/');
    return response.data;
  } catch (error) {
    console.error('Error fetching categories:', error);
    throw error;
  }
};

export const getSubcategories = async (categoryId) => {
  try {
    const response = await api.get(`/categories/${categoryId}/subcategories/`);
    return response.data;
  } catch (error) {
    console.error(`Error fetching subcategories for category ${categoryId}:`, error);
    throw error;
  }
};

export const getReviews = async (providerId) => {
  try {
    const response = await api.get(`/reviews/?provider=${providerId}`);
    return Array.isArray(response.data) ? response.data : [];
  } catch (err) {
    console.error("Failed to fetch reviews:", err);
    return [];
  }
};

export const addReview = async (reviewData) => {
  try {
    const response = await api.post("/reviews/", reviewData);
    return response.data;
  } catch (err) {
    throw new Error(err.response?.data?.error || "Failed to add review");
  }
};

export const getProviderPerformanceChart = async (providerId) => {
  try {
    console.log(`Fetching performance chart for providerId: ${providerId}`);
    const response = await api.get(`providers/${providerId}/performance-chart/`, {
      responseType: "blob", // Important for images
    });
    console.log(`Performance chart fetched for providerId: ${providerId}`);
    return URL.createObjectURL(response.data);
  } catch (err) {
    console.error("Failed to fetch performance chart:", JSON.stringify(err, null, 2));
    throw err;
  }
};

export const getProviderPortfolios = async (providerId) => {
  try {
    console.log(`Fetching portfolios for providerId: ${providerId}`);
    const response = await retryRequest(() => api.get(`/service-providers/${providerId}/portfolios/`));
    console.log(`Portfolios fetched for providerId: ${providerId}`, JSON.stringify(response.data, null, 2));
    return Array.isArray(response.data) ? response.data : [];
  } catch (err) {
    console.error("Failed to fetch provider portfolios:", JSON.stringify(err.message, null, 2));
    throw err;
  }
};


export default api;