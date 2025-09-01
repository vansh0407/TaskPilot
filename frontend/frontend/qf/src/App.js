import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { AppProvider } from "./context/AppContext";
import Navbar from "./components/Navbar";
import CartPage from "./components/CartPage";
import PaymentPage from "./components/PaymentPage";
import HomePage from "./pages/HomePage";
import ServiceProvidersPage from "./pages/ServiceProvidersPage";
import ProviderDetailPage from "./pages/ProviderDetailPage";
import FavoritesPage from "./pages/FavoritesPage";
import BookingPage from "./pages/BookingPage";
import MyBookingsPage from "./pages/MyBookingsPage";
import RecommendationsPage from "./pages/RecommendationsPage";
import ProfilePage from "./pages/ProfilePage";
import LoginPage from "./pages/LoginPage";
import SignupPage from "./pages/SignupPage";
import PricePredictionPage from './pages/PricePredictionPage';
import AllServicesPage from "./pages/AllServicesPage";
import SubcategoriesPage from "./pages/SubcategoriesPage";

function App() {
  return (
    <AppProvider>
      <Router>
        <div className="App">
          <Navbar />
          <main>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/all-services" element={<AllServicesPage />} />
              <Route path="/subcategories/:categoryId" element={<SubcategoriesPage />} />
              <Route path="/providers" element={<ServiceProvidersPage />} />
              <Route path="/providers/:id" element={<ProviderDetailPage />} />
              <Route path="/favorites" element={<FavoritesPage />} />
              <Route path="/bookings" element={<BookingPage />} />
              <Route path="/my-bookings" element={<MyBookingsPage />} />
              <Route path="/recommendations" element={<RecommendationsPage />} />
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/signup" element={<SignupPage />} />
              <Route path="/predict-price" element={<PricePredictionPage />} />
              <Route path="/cart" element={<CartPage />} />
              <Route path="/payment" element={<PaymentPage />} />
            </Routes>
          </main>
        </div>
      </Router>
    </AppProvider>
  );
}

export default App;