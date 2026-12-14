import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import HomePage from './pages/HomePage';
import ProductListingPage from './pages/ProductListingPage';
import ProductDetailsPage from './pages/ProductDetailsPage';
import PlaceholderRoutePage from './pages/PlaceholderRoutePage';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/products" element={<ProductListingPage />} />
        <Route path="/products/:id" element={<ProductDetailsPage />} />
        <Route
          path="/login"
          element={
            <PlaceholderRoutePage
              title="Customer Login & Registration"
              phase="Phase 3"
              description="JWT authentication for Customer and Admin accounts will be implemented in Phase 3."
            />
          }
        />
        <Route
          path="/admin/login"
          element={
            <PlaceholderRoutePage
              title="Admin Portal Login"
              phase="Phase 3"
              description="Dedicated Admin authentication and role-protected routes will be implemented in Phase 3."
            />
          }
        />
        <Route
          path="/wishlist"
          element={
            <PlaceholderRoutePage
              title="Your Wishlist"
              phase="Phase 4"
              description="Saved outfits and wishlist management will be connected in Phase 4."
            />
          }
        />
        <Route
          path="/cart"
          element={
            <PlaceholderRoutePage
              title="Rental Cart"
              phase="Phase 5"
              description="Rental booking cart, price breakdown, and Razorpay checkout will be implemented in Phases 5–6."
            />
          }
        />
        <Route
          path="/dashboard"
          element={
            <PlaceholderRoutePage
              title="Customer Dashboard"
              phase="Phase 4"
              description="Unified Rent & Lend customer dashboard will be built in Phase 4."
            />
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
