function createUserController(userService) {
    async function getProfile(req, res) {
        try {
            const user = await userService.getProfile(req.user.id);

            if (!user) {
                return res.status(404).json({
                    success: false,
                    message: "User not found"
                });
            }

            return res.status(200).json({
                success: true,
                data: user
            });
        } catch (error) {
            console.error("Unable to fetch user profile");

            return res.status(500).json({
                success: false,
                message: "Unable to fetch user profile"
            });
        }
    }

    async function updateProfile(req, res) {
        const body = req.body;
        const name = body && body.name;

        if (
            !body ||
            typeof body !== "object" ||
            Array.isArray(body) ||
            Object.keys(body).length !== 1 ||
            !Object.hasOwn(body, "name") ||
            typeof name !== "string" ||
            name.trim().length === 0 ||
            name.trim().length > 100
        ) {
            return res.status(400).json({
                success: false,
                message: "Provide a valid name"
            });
        }

        try {
            const user = await userService.updateProfile(
                req.user.id,
                name.trim()
            );

            if (!user) {
                return res.status(404).json({
                    success: false,
                    message: "User not found"
                });
            }

            return res.status(200).json({
                success: true,
                data: user
            });
        } catch (error) {
            console.error("Unable to update user profile");

            return res.status(500).json({
                success: false,
                message: "Unable to update user profile"
            });
        }
    }

    async function listUsers(req, res) {
        try {
            const users = await userService.listUsers();
            return res.status(200).json({ success: true, data: users });
        } catch (error) {
            console.error("Unable to list users");
            return res.status(500).json({
                success: false,
                message: "Unable to list users"
            });
        }
    }

    return {
        getProfile,
        updateProfile,
        listUsers
    };
}

module.exports = { createUserController };