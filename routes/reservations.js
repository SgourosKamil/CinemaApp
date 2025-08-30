// routes/reservations.js
const express = require("express");
const router = express.Router();
const pool = require("../db");
const auth = require("../middleware/auth");

// helpers
function cleanSeats(seatStr) {
  return (seatStr || "")
    .split(",")
    .map((s) => s.trim().toUpperCase())
    .filter(Boolean)
    .join(",");
}

// CREATE reservation
router.post("/", auth, async (req, res) => {
  const { movie_id, cinema_id, date, time, seat_numbers } = req.body || {};
  if (!movie_id || !cinema_id || !date || !time || !seat_numbers) {
    return res
      .status(400)
      .json({ error: "movie_id, cinema_id, date, time, seat_numbers are required" });
  }
  try {
    const conn = await pool.getConnection();

    // verify movie belongs to cinema (defensive)
    const mv = await conn.query(
      "SELECT 1 FROM movies WHERE movie_id = ? AND cinema_id = ?",
      [movie_id, cinema_id]
    );
    if (mv.length === 0) {
      conn.release();
      return res.status(400).json({ error: "Movie does not belong to the given cinema" });
    }

    // conflict check for the same showtime
    const rows = await conn.query(
      `SELECT seat_numbers FROM reservations
       WHERE cinema_id = ? AND movie_id = ? AND date = ? AND time = ?`,
      [cinema_id, movie_id, date, time]
    );
    const taken = new Set(
      rows.flatMap((r) => cleanSeats(r.seat_numbers).split(",")).filter(Boolean)
    );
    const requested = cleanSeats(seat_numbers).split(",").filter(Boolean);
    const conflicts = requested.filter((s) => taken.has(s));
    if (conflicts.length > 0) {
      conn.release();
      return res.status(409).json({ error: "Seat(s) already booked", seats: conflicts });
    }

    await conn.query(
      `INSERT INTO reservations (user_id, movie_id, cinema_id, date, time, seat_numbers)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [req.user.user_id, movie_id, cinema_id, date, time, cleanSeats(seat_numbers)]
    );
    conn.release();
    res.status(201).json({ message: "Reservation created" });
  } catch (e) {
    console.error("[RESERVATIONS POST ERROR]", e);
    res.status(500).json({ error: e.message });
  }
});

// LIST my reservations
router.get("/me", auth, async (req, res) => {
  try {
    const conn = await pool.getConnection();
    const rows = await conn.query(
      `SELECT r.*, m.title, c.name AS cinema_name, c.location
       FROM reservations r
       JOIN movies m ON m.movie_id = r.movie_id
       JOIN cinemas c ON c.cinema_id = r.cinema_id
       WHERE r.user_id = ?
       ORDER BY r.date DESC, r.time DESC`,
      [req.user.user_id]
    );
    conn.release();
    res.json(rows);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// DELETE my reservation
router.delete("/:id", auth, async (req, res) => {
  try {
    const conn = await pool.getConnection();
    const result = await conn.query(
      "DELETE FROM reservations WHERE reservation_id = ? AND user_id = ?",
      [req.params.id, req.user.user_id]
    );
    conn.release();
    if (result.affectedRows === 0)
      return res.status(404).json({ error: "Reservation not found" });
    res.json({ message: "Reservation deleted" });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// ⚠️ NEW: GET taken seats for a showtime
// GET /reservations/taken?cinema_id=&movie_id=&date=&time=
router.get("/taken", async (req, res) => {
  const { cinema_id, movie_id, date, time } = req.query || {};
  if (!cinema_id || !movie_id || !date || !time) {
    return res
      .status(400)
      .json({ error: "cinema_id, movie_id, date, time are required" });
  }
  try {
    const conn = await pool.getConnection();
    const rows = await conn.query(
      `SELECT seat_numbers FROM reservations
       WHERE cinema_id = ? AND movie_id = ? AND date = ? AND time = ?`,
      [cinema_id, movie_id, date, time]
    );
    conn.release();

    const taken = new Set();
    rows.forEach((r) =>
      (r.seat_numbers || "")
        .split(",")
        .map((s) => s.trim().toUpperCase())
        .filter(Boolean)
        .forEach((s) => taken.add(s))
    );
    res.json({ taken: Array.from(taken) });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;
