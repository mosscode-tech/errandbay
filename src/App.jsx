import { useState } from "react";
import {
  BrowserRouter,
  Route,
  Routes,
  Link,
  useNavigate,
} from "react-router-dom";
import { ToastContainer } from "react-toastify";
import { FiShoppingBag, FiPackage, FiSearch, FiBookOpen } from "react-icons/fi";
import { AuthProvider } from "./context/AuthContext.jsx";
import { CartProvider } from "./context/CartContext.jsx";
import Navbar from "./components/Navbar.jsx";
import CartDrawer from "./components/CartDrawer.jsx";
import SEO from "./components/SEO.jsx";
import AboutPage from "./pages/AboutPage.jsx";
import FaqPage from "./pages/FaqPage.jsx";
import BlogPage from "./pages/BlogPage.jsx";
import BlogPostPage from "./pages/BlogPostPage.jsx";
import ShopPage from "./pages/ShopPage.jsx";
import ProductDetailPage from "./pages/ProductDetailPage.jsx";
import ParcelBookingPage from "./pages/ParcelBookingPage.jsx";
import TrackPage from "./pages/TrackPage.jsx";
import CheckoutPage from "./pages/CheckoutPage.jsx";
import AdminStaffPage from "./pages/AdminStaffPage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import Footer from "./components/Footer.jsx";
import ProfilePage from "./pages/ProfilePage.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";

function HomePlaceholder() {
  return (
    <main className="flex flex-col items-center justify-center px-4 sm:px-6 py-16 sm:py-20">
      <SEO
        title="ErrandBay | Shop Essentials & Send Parcels Fast"
        description="Shop everyday essentials or book reliable local parcel delivery."
      />
      <div className="max-w-xl w-full bg-white rounded-2xl shadow-sm border border-slate-200 p-6 sm:p-8 text-center">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
          ErrandBay
        </h1>
        <p className="text-sm sm:text-base text-slate-600 mt-2">
          Shop essentials, book local parcel delivery, track orders, or read our
          latest guides.
        </p>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6">
          <Link
            to="/shop"
            className="flex items-center justify-center gap-2 rounded-lg bg-slate-900 text-white py-2.5 px-4 text-sm font-medium hover:bg-slate-800 transition-colors"
          >
            <FiShoppingBag /> Shop
          </Link>
          <Link
            to="/parcel-delivery"
            className="flex items-center justify-center gap-2 rounded-lg border border-slate-300 text-slate-800 py-2.5 px-4 text-sm font-medium hover:bg-slate-50 transition-colors"
          >
            <FiPackage /> Parcel
          </Link>
          <Link
            to="/track"
            className="flex items-center justify-center gap-2 rounded-lg border border-slate-300 text-slate-800 py-2.5 px-4 text-sm font-medium hover:bg-slate-50 transition-colors"
          >
            <FiSearch /> Track
          </Link>
          <Link
            to="/blog"
            className="flex items-center justify-center gap-2 rounded-lg border border-slate-300 text-slate-800 py-2.5 px-4 text-sm font-medium hover:bg-slate-50 transition-colors"
          >
            <FiBookOpen /> Blog
          </Link>
        </div>
      </div>
    </main>
  );
}

function AppShell() {
  const [cartOpen, setCartOpen] = useState(false);
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar onOpenCart={() => setCartOpen(true)} />
      <div className="flex-1">
        <Routes>
          <Route path="/" element={<HomePlaceholder />} />
          <Route
            path="/shop"
            element={<ShopPage onOpenCart={() => setCartOpen(true)} />}
          />
          <Route path="/products/:slug" element={<ProductDetailPage />} />
          <Route path="/parcel-delivery" element={<ParcelBookingPage />} />
          <Route path="/track" element={<TrackPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/faq" element={<FaqPage />} />
          <Route path="/blog" element={<BlogPage />} />
          <Route path="/blog/:slug" element={<BlogPostPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/admin" element={<AdminStaffPage />} />
          <Route path="/staff" element={<AdminStaffPage />} />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <ProfilePage />
              </ProtectedRoute>
            }
          />
        </Routes>
      </div>
      <Footer />
      <CartDrawer
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        onCheckout={() => navigate("/checkout")}
      />
      <ToastContainer position="bottom-right" autoClose={3000} />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <AppShell />
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
