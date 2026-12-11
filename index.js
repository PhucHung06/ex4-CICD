const express = require("express");
const app = express();

app.get("/", async (req, res) => {
    res.status(200).send("Xin chào bạn! CI/CD with Docker & GitHub Actions");
});

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
