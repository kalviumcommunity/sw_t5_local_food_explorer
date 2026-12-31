import { Link } from "react-router-dom";
import { Heart } from "lucide-react";

function Favourites() {
    return (
        <div className="user-page">
            <div className="user-page__header">
                <h1>My Favourites</h1>
                <p>Your saved dishes, all in one place.</p>
            </div>

            <div className="user-page__empty">
                <Heart size={48} />

                <h2>No favourites yet</h2>

                <p>
                    Explore dishes and save your favourites
                    to find them here.
                </p>

                <Link to="/home" className="user-page__button">
                    Explore Dishes
                </Link>
            </div>
        </div>
    );
}

export default Favourites;
