// routes/classes.js - Enhanced version
const express = require('express');
const router = express.Router();
const db = require('../config/database');

// GET /api/classes/user/:userId - Get user's classes
router.get('/user/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    
    const result = await db.query(
      `SELECT * FROM classes 
       WHERE user_id = $1 
       ORDER BY 
         CASE 
           WHEN schedule_days @> '{"Mon"}' THEN 1
           WHEN schedule_days @> '{"Tue"}' THEN 2
           WHEN schedule_days @> '{"Wed"}' THEN 3
           WHEN schedule_days @> '{"Thu"}' THEN 4
           WHEN schedule_days @> '{"Fri"}' THEN 5
           ELSE 6
         END,
         schedule_time`,
      [userId]
    );
    
    res.json({ success: true, data: result.rows });
  } catch (error) {
    console.error('Error fetching classes:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch classes' });
  }
});

// POST /api/classes - Create new class
router.post('/', async (req, res) => {
  try {
    const { user_id, course_name, course_code, schedule_time, schedule_days, location, lecturer, type } = req.body;
    
    // Validate required fields
    if (!course_name || !schedule_time || !schedule_days) {
      return res.status(400).json({ 
        success: false, 
        error: 'Course name, schedule time, and days are required' 
      });
    }

    const result = await db.query(
      `INSERT INTO classes 
       (user_id, course_name, course_code, schedule_time, schedule_days, location, lecturer, type) 
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8) 
       RETURNING *`,
      [user_id, course_name, course_code, schedule_time, schedule_days, location, lecturer, type]
    );
    
    res.status(201).json({ 
      success: true, 
      data: result.rows[0],
      message: 'Class added successfully!' 
    });
  } catch (error) {
    console.error('Error creating class:', error);
    res.status(500).json({ success: false, error: 'Failed to create class' });
  }
});

// PUT /api/classes/:id - Update class
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { course_name, course_code, schedule_time, schedule_days, location, lecturer, type } = req.body;
    
    const result = await db.query(
      `UPDATE classes 
       SET course_name = $1, course_code = $2, schedule_time = $3, schedule_days = $4, 
           location = $5, lecturer = $6, type = $7, updated_at = CURRENT_TIMESTAMP 
       WHERE id = $8 
       RETURNING *`,
      [course_name, course_code, schedule_time, schedule_days, location, lecturer, type, id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Class not found' });
    }
    
    res.json({ 
      success: true, 
      data: result.rows[0],
      message: 'Class updated successfully!' 
    });
  } catch (error) {
    console.error('Error updating class:', error);
    res.status(500).json({ success: false, error: 'Failed to update class' });
  }
});

// DELETE /api/classes/:id - Delete class
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const result = await db.query('DELETE FROM classes WHERE id = $1 RETURNING *', [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Class not found' });
    }
    
    res.json({ 
      success: true, 
      message: 'Class deleted successfully',
      deletedClass: result.rows[0] 
    });
  } catch (error) {
    console.error('Error deleting class:', error);
    res.status(500).json({ success: false, error: 'Failed to delete class' });
  }
});

module.exports = router;