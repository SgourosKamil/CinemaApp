// routes/movies.js
const express = require("express");
const router = express.Router();
const pool = require("../db");

// GET /movies → all movies (optional ?cinema_id=1)
router.get("/", async (req, res) => {
  const { cinema_id } = req.query;
  try {
    const conn = await pool.getConnection();

    let rows;
    if (cinema_id) {
      rows = await conn.query(
        "SELECT m.*, c.name AS cinema_name, c.location FROM movies m JOIN cinemas c ON c.cinema_id = m.cinema_id WHERE m.cinema_id = ?",
        [cinema_id]
      );
    } else {
      rows = await conn.query(
        "SELECT m.*, c.name AS cinema_name, c.location FROM movies m JOIN cinemas c ON c.cinema_id = m.cinema_id"
      );
    }

    conn.release();
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
