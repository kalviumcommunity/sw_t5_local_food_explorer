const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PASSWORD_PATTERN = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).+$/;

function validateEmail(email) {
    if (
        typeof email !== "string" ||
        email.trim().length > 254 ||
        !EMAIL_PATTERN.test(email.trim())
    ) {
        return null;
    }

    return email.trim().toLowerCase();
}

function validatePassword(password) {
    return (
        typeof password === "string" &&
        password.length >= 8 &&
        password.length <= 72 &&
        Buffer.byteLength(password, "utf8") <= 72 &&
        PASSWORD_PATTERN.test(password)
    );
}

function createAuthController(authService) {
    async function register(req, res) {
        const { name, email, password } = req.body || {};
        const normalizedEmail = validateEmail(email);

        if (
            typeof name !== "string" ||
            name.trim().length === 0 ||
            name.trim().length > 100 ||
            !normalizedEmail ||
            !validatePassword(password)
        ) {
            return res.status(400).json({
                success: false,
                message: "Provide a name, valid email, and password with at least 8 characters, including uppercase, lowercase, and a number"
            });
        }

        try {
            const user = await authService.register({
                name: name.trim(),
                email: normalizedEmail,
                password
            });
            return res.status(201).json({ success: true, data: user });
        } catch (error) {
            if (error.code === "23505") {
                return res.status(409).json({
                    success: false,
                    message: "An account with this email already exists"
                });
            }

            console.error("User registration failed", error.message);
            return res.status(500).json({
                success: false,
                message: "Unable to register user"
            });
        }
    }

    async function login(req, res) {
        const { email, password } = req.body || {};
        const normalizedEmail = validateEmail(email);

        if (
            !normalizedEmail ||
            typeof password !== "string" ||
            password.length === 0 ||
            password.length > 72 ||
            Buffer.byteLength(password, "utf8") > 72
        ) {
            return res.status(400).json({
                success: false,
                message: "Provide a valid email and password"
            });
        }

        try {
            const result = await authService.login({
                email: normalizedEmail,
                password
            });

            if (!result) {
                return res.status(401).json({
                    success: false,
                    message: "Invalid email or password"
                });
            }

            return res.status(200).json({ success: true, data: result });
        } catch (error) {
            console.error("User login failed", error.message);
            return res.status(500).json({
                success: false,
                message: "Unable to log in"
            });
        }
    }

    function getCurrentUser(req, res) {
        return res.status(200).json({ success: true, data: req.user });
    }

    async function logout(req, res) {
        try {
            await authService.logout(req.user.id, req.authSessionId);
            return res.status(200).json({
                success: true,
                message: "Logged out successfully"
            });
        } catch (error) {
            console.error("User logout failed");
            return res.status(500).json({
                success: false,
                message: "Unable to log out"
            });
        }
    }

    async function requestPasswordReset(req, res) {
        const normalizedEmail = validateEmail((req.body || {}).email);
        if (!normalizedEmail) {
            return res.status(400).json({
                success: false,
                message: "Provide a valid email"
            });
        }

        try {
            await authService.requestPasswordReset(normalizedEmail);
            return res.status(202).json({
                success: true,
                message: "If an account exists for this email, password reset instructions will be sent"
            });
        } catch (error) {
            console.error("Password reset email delivery failed");
            return res.status(202).json({
                success: true,
                message: "If an account exists for this email, password reset instructions will be sent"
            });
        }
    }

    async function resetPassword(req, res) {
        const { token, password } = req.body || {};
        if (
            typeof token !== "string" ||
            !/^[a-f0-9]{64}$/i.test(token) ||
            !validatePassword(password)
        ) {
            return res.status(400).json({
                success: false,
                message: "Provide a valid reset token and a password with at least 8 characters, including uppercase, lowercase, and a number"
            });
        }

        try {
            const reset = await authService.resetPassword({ token, password });
            if (!reset) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid or expired password reset token"
                });
            }

            return res.status(200).json({
                success: true,
                message: "Password reset successfully; please log in again"
            });
        } catch (error) {
            console.error("Password reset failed");
            return res.status(500).json({
                success: false,
                message: "Unable to reset password"
            });
        }
    }

    return {
        register,
        login,
        getCurrentUser,
        logout,
        requestPasswordReset,
        resetPassword
    };
}

module.exports = { createAuthController };
