// routes/rides.js
const express = require('express');
const router = express.Router();
const db = require('../config/database');

// GET /api/rides - Get all active rides
router.get('/', async (req, res) => {
  try {
    const result = await db.query(
      'SELECT * FROM rides WHERE is_active = true ORDER BY departure_time'
    );
    
    res.json({ success: true, data: result.rows });
  } catch (error) {
    console.error('Error fetching rides:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch rides' });
  }
});

// POST /api/rides - Create new ride
router.post('/', async (req, res) => {
  try {
    const { driver_name, driver_rating, vehicle_type, available_seats, departure_time, price, pickup_location, destination } = req.body;
    
    const result = await db.query(
      `INSERT INTO rides 
       (driver_name, driver_rating, vehicle_type, available_seats, departure_time, price, pickup_location, destination) 
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8) 
       RETURNING *`,
      [driver_name, driver_rating, vehicle_type, available_seats, departure_time, price, pickup_location, destination]
    );
    
    res.status(201).json({ success: true, data: result.rows[0] });
  } catch (error) {
    console.error('Error creating ride:', error);
    res.status(500).json({ success: false, error: 'Failed to create ride' });
  }
});

module.exports = router;