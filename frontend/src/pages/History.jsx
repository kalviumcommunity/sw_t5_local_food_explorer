import { Link } from "react-router-dom";
import { History as HistoryIcon } from "lucide-react";

function History() {
    return (
        <div className="user-page">
            <div className="user-page__header">
                <h1>Viewing History</h1>
                <p>View your recently explored dishes.</p>
            </div>

            <div className="user-page__empty">
                <HistoryIcon size={48} />

                <h2>No history yet</h2>

                <p>
                    Dishes you explore will appear here.
                </p>

                <Link to="/home" className="user-page__button">
                    Explore Dishes
                </Link>
            </div>
        </div>
    );
}

export default History;
