const express = require("express");
const app = express();

app.get("/", async (req, res) => {
    res.status(200).send("Xin chào bạn! CI/CD with Docker & GitHub Actions");
});

// Start server
app.listen(3000, () => {
    console.log("Server running on http://localhost:3000");
});
