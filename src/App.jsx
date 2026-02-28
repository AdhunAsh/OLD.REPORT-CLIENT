import React, { useContext, useState, useEffect } from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import PageWrapper from "./components/PageWrapper";
import Collection from "./pages/Collection";
import Home from "./pages/Home";
import Product from "./pages/Product";
import About from "./pages/About";
import Contact from "./pages/Contact";
import Cart from "./pages/Cart";
import PlaceOrder from "./pages/PlaceOrder";
import Orders from "./pages/Orders";
import Footer from "./components/Footer";
import NavBar from "./components/NavBar";
import SearchBar from "./components/SearchBar";
import Loading from "./components/Loading";
import { ToastContainer } from "react-toastify";
import {
    SignIn,
    SignUp,
    SignedIn,
    SignedOut,
} from "@clerk/clerk-react";
import { Navigate } from "react-router-dom";
import Profile from "./pages/Profile";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import TermsConditions from "./pages/TermsConditions";
import ShippingPolicy from "./pages/ShippingPolicy";
import ErrorBoundary from "./components/ErrorBoundary";
import { TOAST_CONFIG } from "./utils/constants";
import AdminCoupons from "./pages/AdminCoupons";
import { ShopContext } from "./context/ShopContext";
import "react-toastify/dist/ReactToastify.css";

export const backendUrl = import.meta.env.VITE_BACKEND_URL;

const App = () => {
    const { loading } = useContext(ShopContext);
    const location = useLocation();
    const [showInitialLoading, setShowInitialLoading] = useState(true);

    useEffect(() => {
        const timer = setTimeout(() => {
            setShowInitialLoading(false);
        }, 1000);
        return () => clearTimeout(timer);
    }, []);

    // Don't show loading for auth routes to prevent interference with Clerk flow
    const isAuthRoute = location.pathname.startsWith('/login') || location.pathname.startsWith('/signup');
    
    if ((loading || showInitialLoading) && !isAuthRoute) {
        return <Loading />;
    }

    // Don't trigger PageWrapper re-render for login/signup sub-routes
    const getPageKey = () => {
        if (location.pathname.startsWith('/login')) return '/login';
        if (location.pathname.startsWith('/signup')) return '/signup';
        return location.pathname;
    };

    return (
        <ErrorBoundary>
            <div className="px-4 sm:px-[5vw] md:px-[7vw] lg:px-[9vw]">
                <ToastContainer {...TOAST_CONFIG} />
                {!isAuthRoute && <NavBar />}
                {!isAuthRoute && <SearchBar />}

                <main>
                    <PageWrapper key={getPageKey()}>
                        <Routes>
                            {/* Public Routes */}
                            <Route path="/" element={<Home />} />
                            <Route path="/collection" element={<Collection />} />
                            <Route path="/about" element={<About />} />
                            <Route path="/contact" element={<Contact />} />
                            <Route path="/privacy-policy" element={<PrivacyPolicy />} />
                            <Route path="/terms-conditions" element={<TermsConditions />} />
                            <Route path="/shipping-policy" element={<ShippingPolicy />} />
                            <Route
                                path="/product/:productId"
                                element={<Product />}
                            />
                            <Route path="/profile" element={<Profile />} />
                        {/* Clerk Auth Routes */}
                        <Route
                            path="/login/*"
                            element={
                                <>
                                <SignedOut>
                                    <div className="min-h-screen bg-white flex items-center justify-center">
                                        <SignIn
                                            routing="path"
                                            path="/login"
                                            signUpUrl="/signup"
                                            fallbackRedirectUrl="/"
                                        />
                                    </div>
                                </SignedOut>
                                <SignedIn>
                                    <Navigate to="/" replace />
                                </SignedIn>
                                </>
                            }
                        />
                        <Route
                            path="/signup/*"
                            element={
                                <>
                                <SignedOut>
                                    <div className="min-h-screen bg-white flex items-center justify-center">
                                        <SignUp 
                                            routing="path" 
                                            path="/signup"
                                            signInUrl="/login"
                                            fallbackRedirectUrl="/"
                                        />
                                    </div>
                                </SignedOut>
                                <SignedIn>
                                    <Navigate to="/" replace />
                                </SignedIn>
                                </>
                            }
                        />

                        {/* Protected Routes */}
                        <Route
                            path="/cart"
                            element={
                                <>
                                    <SignedIn>
                                        <Cart />
                                    </SignedIn>
                                    <SignedOut>
                                        <Navigate to="/login" replace />
                                    </SignedOut>
                                </>
                            }
                        />
                        <Route
                            path="/placeorder"
                            element={
                                <>
                                    <SignedIn>
                                        <PlaceOrder />
                                    </SignedIn>
                                    <SignedOut>
                                        <Navigate to="/login" replace />
                                    </SignedOut>
                                </>
                            }
                        />
                        <Route
                            path="/orders"
                            element={
                                <>
                                    <SignedIn>
                                        <Orders />
                                    </SignedIn>
                                    <SignedOut>
                                        <Navigate to="/login" replace />
                                    </SignedOut>
                                </>
                            }
                        />

                        {/* Admin Routes */}
                        <Route
                            path="/admin/coupons"
                            element={
                                <>
                                    <SignedIn>
                                        <AdminCoupons />
                                    </SignedIn>
                                    <SignedOut>
                                        <Navigate to="/login" replace />
                                    </SignedOut>
                                </>
                            }
                        />

                        {/* Fallback: Handle unknown paths for both signed in and signed out users */}
                        <Route
                            path="*"
                            element={
                                <>
                                    <SignedIn>
                                        <Navigate to="/" replace />
                                    </SignedIn>
                                    <SignedOut>
                                        <Navigate to="/login" replace />
                                    </SignedOut>
                                </>
                            }
                        />
                        </Routes>
                    </PageWrapper>
                </main>

                <Footer />
            </div>
        </ErrorBoundary>
    );
};

export default App;
