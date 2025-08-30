// server.js
const express = require("express");
const cors = require("cors");
const app = express();

app.use(cors());
app.use(express.json());

// Routes
const cinemasRoute = require("./routes/cinemas");
app.use("/cinemas", cinemasRoute);

const authRoute = require("./routes/auth");
app.use("/auth", authRoute);

const moviesRoute = require("./routes/movies");
app.use("/movies", moviesRoute);

const reservationsRoute = require("./routes/reservations");
app.use("/reservations", reservationsRoute);

// Root route
app.get("/", (req, res) => {
  res.send("Movie Reservation API is running 🎬");
});

// Start server
const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
