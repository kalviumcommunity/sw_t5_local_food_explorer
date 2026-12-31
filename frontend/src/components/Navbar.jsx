import { Link, NavLink, useNavigate } from "react-router-dom";
import {
    Home,
    Heart,
    History,
    User,
    Star,
    LogOut
} from "lucide-react";

function Navbar() {
    const navigate = useNavigate();

    function handleLogout() {
        localStorage.removeItem("token");
        localStorage.removeItem("user");

        navigate("/login");
    }

    return (
        <nav className="navbar">
            <Link to="/home" className="navbar__brand">
                Local Food Explorer
            </Link>

            <div className="navbar__links">
                <NavLink to="/home">
                    <Home size={18} />
                    Home
                </NavLink>

                <NavLink to="/favourites">
                    <Heart size={18} />
                    Favourites
                </NavLink>

                <NavLink to="/history">
                    <History size={18} />
                    History
                </NavLink>

                <NavLink to="/reviews">
                    <Star size={18} />
                    Reviews
                </NavLink>

                <NavLink to="/profile">
                    <User size={18} />
                    Profile
                </NavLink>
            </div>

            <button
                className="navbar__logout"
                onClick={handleLogout}
            >
                <LogOut size={18} />
                Logout
            </button>
        </nav>
    );
}

export default Navbar;
