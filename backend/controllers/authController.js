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

            console.error("User registration failed");
            return res.status(500).json({
                success: false,
                message: "Unable to register user"
            });
        }
    }

    async function login(req, res) {
        const { email, password } = req.body || {};
        const normalizedEmail = validateEmail(email);

        if (!normalizedEmail || typeof password !== "string" || !password) {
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
            console.error("User login failed");
            return res.status(500).json({
                success: false,
                message: "Unable to log in"
            });
        }
    }

    function getCurrentUser(req, res) {
        return res.status(200).json({ success: true, data: req.user });
    }

    return { register, login, getCurrentUser };
}

module.exports = { createAuthController };
