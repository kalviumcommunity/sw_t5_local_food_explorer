import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import Home from "./pages/Home";
import Favourites from "./pages/Favourites";
import History from "./pages/History";
import Profile from "./pages/Profile";
import Reviews from "./pages/Reviews";
import "./auth.css";

import UserLayout from "./components/UserLayout";
import ProtectedRoute from "./components/ProtectedRoute";

function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<Landing />} />

                <Route path="/login" element={<Login />} />

                <Route path="/register" element={<Register />} />

                <Route path="/forgot-password" element={<ForgotPassword />} />

                <Route path="/reset-password" element={<ResetPassword />} />

                <Route element={<ProtectedRoute />}>
                    <Route element={<UserLayout />}>
                        <Route path="/home" element={<Home />} />

                        <Route path="/favourites" element={<Favourites />} />

                        <Route path="/history" element={<History />} />

                        <Route path="/profile" element={<Profile />} />

                        <Route path="/reviews" element={<Reviews />} />
                    </Route>
                </Route>

                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
        </BrowserRouter>
    );
}

export default App;
