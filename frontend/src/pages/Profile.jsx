import { useState } from "react";
import { Link } from "react-router-dom";
import { User } from "lucide-react";

function Profile() {
    const [user] = useState(() => {
        const savedUser = localStorage.getItem("user");
        return savedUser ? JSON.parse(savedUser) : null;
    });

    return (
        <div className="user-page">
            <div className="user-page__header">
                <h1>My Profile</h1>
                <p>View your account information.</p>
            </div>

            {user ? (
                <div className="profile-card">
                    <User size={48} />

                    <h2>{user.name}</h2>

                    <p>Email: {user.email}</p>

                    <p>Role: {user.role || "User"}</p>
                </div>
            ) : (
                <div className="user-page__empty">
                    <User size={48} />

                    <h2>Not logged in</h2>

                    <Link to="/login" className="user-page__button">
                        Login
                    </Link>
                </div>
            )}
        </div>
    );
}

export default Profile;
