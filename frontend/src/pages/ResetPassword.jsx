import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";

function ResetPassword() {
    const [searchParams] = useSearchParams();
    const token = searchParams.get("token");

    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    async function handleSubmit(e) {
        e.preventDefault();
        setError("");
        setMessage("");

        if (!token) {
            setError("Invalid or missing reset token.");
            return;
        }

        if (password !== confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        setLoading(true);

        try {
            const response = await fetch(
                "/api/auth/password-reset/confirm",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({ token, password })
                }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "Password reset failed");
            }

            setMessage("Password reset successfully.");
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="auth-page">
            <div className="auth-card">
                <h1>Reset Password</h1>

                <p>Enter your new password.</p>

                <form onSubmit={handleSubmit}>
                    <label>New Password</label>

                    <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Enter new password"
                        minLength={8}
                        maxLength={72}
                        required
                    />

                    <label>Confirm Password</label>

                    <input
                        type="password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Confirm new password"
                        required
                    />

                    {error && <p className="auth-error">{error}</p>}

                    {message && <p className="auth-success">{message}</p>}

                    <button type="submit" disabled={loading || !!message}>
                        {loading ? "Resetting..." : "Reset Password"}
                    </button>
                </form>

                <p>
                    <Link to="/login">Back to Login</Link>
                </p>
            </div>
        </div>
    );
}

export default ResetPassword;
