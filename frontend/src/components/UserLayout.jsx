import { Outlet } from "react-router-dom";
import Navbar from "./Navbar";
import "../user-layout.css";

function UserLayout() {
    return (
        <div className="user-layout">
            <Navbar />

            <main className="user-layout__content">
                <Outlet />
            </main>
        </div>
    );
}

export default UserLayout;
