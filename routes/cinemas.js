// routes/cinemas.js
const express = require("express");
const router = express.Router();
const pool = require("../db");

// GET /cinemas → return all cinemas
router.get("/", async (req, res) => {
  try {
    const conn = await pool.getConnection();
    const rows = await conn.query("SELECT * FROM cinemas");
    conn.release();
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
