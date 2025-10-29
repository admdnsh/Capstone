const express = require('express');
const router = express.Router();
const db = require('../config/database');

// GET all users
router.get('/', async (req, res) => {
  try {
    const result = await db.query('SELECT * FROM users ORDER BY created_at DESC');
    res.json({
      success: true,
      data: result.rows,
      count: result.rowCount
    });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to fetch users' });
  }
});

// POST create user
router.post('/', async (req, res) => {
  try {
    const { student_id, name, email, faculty, year } = req.body;
    const result = await db.query(
      `INSERT INTO users (student_id, name, email, faculty, year) 
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [student_id, name, email, faculty, year]
    );
    res.status(201).json({ success: true, data: result.rows[0] });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to create user' });
  }
});

module.exports = router;