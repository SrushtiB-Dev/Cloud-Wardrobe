import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import HomePage from './pages/HomePage';
import PlaceholderRoutePage from './pages/PlaceholderRoutePage';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route
          path="/products"
          element={
            <PlaceholderRoutePage
              title="Browse Rental Wardrobe"
              phase="Phase 2"
              description="The full marketplace product listing page with sidebar filters, mobile filter drawer, sorting, and live backend data will be built in Phase 2."
            />
          }
        />
        <Route
          path="/products/:id"
          element={
            <PlaceholderRoutePage
              title="Outfit Details & Booking"
              phase="Phase 2"
              description="The product detail page with gallery, rental date availability, security deposit breakdown, and booking flow will be built in Phase 2."
            />
          }
        />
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
