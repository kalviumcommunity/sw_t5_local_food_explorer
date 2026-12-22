const express = require("express");
const cors = require("cors");
require("dotenv").config();

const dishRoutes = require("./routes/dishRoutes");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
    res.send("Local Food Explorer API");
});

app.get("/api/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Backend is running"
    });
});

app.use("/api/dishes", dishRoutes);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});