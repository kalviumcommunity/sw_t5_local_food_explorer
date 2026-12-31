import { Link } from "react-router-dom";
import { Star } from "lucide-react";

function Reviews() {
    return (
        <div className="user-page">
            <div className="user-page__header">
                <h1>My Ratings & Reviews</h1>

                <p>View the ratings and reviews you have submitted.</p>
            </div>

            <div className="user-page__empty">
                <Star size={48} />

                <h2>No reviews yet</h2>

                <p>
                    Your ratings and reviews will appear here.
                </p>

                <Link to="/home" className="user-page__button">
                    Explore Dishes
                </Link>
            </div>
        </div>
    );
}

export default Reviews;
