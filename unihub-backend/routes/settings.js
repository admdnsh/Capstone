// routes/settings.js
const express = require('express');
const router = express.Router();
const db = require('../config/database');

// GET /api/settings/:userId - Get user settings
router.get('/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    
    const result = await db.query(
      `SELECT us.*, u.name, u.student_id 
       FROM user_settings us 
       JOIN users u ON us.user_id = u.id 
       WHERE us.user_id = $1`,
      [userId]
    );
    
    if (result.rows.length === 0) {
      // Return default settings if not found
      return res.json({
        success: true,
        data: {
          notifications: true,
          dark_mode: false,
          auto_ride_suggestions: true,
          low_balance_alerts: true,
          study_reminders: true,
          user_id: parseInt(userId)
        }
      });
    }
    
    res.json({ success: true, data: result.rows[0] });
  } catch (error) {
    console.error('Error fetching settings:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch settings' });
  }
});

// POST /api/settings - Create or update user settings
router.post('/', async (req, res) => {
  try {
    const { user_id, notifications, dark_mode, auto_ride_suggestions, low_balance_alerts, study_reminders } = req.body;
    
    const result = await db.query(
      `INSERT INTO user_settings 
       (user_id, notifications, dark_mode, auto_ride_suggestions, low_balance_alerts, study_reminders) 
       VALUES ($1, $2, $3, $4, $5, $6)
       ON CONFLICT (user_id) 
       DO UPDATE SET 
         notifications = $2, 
         dark_mode = $3, 
         auto_ride_suggestions = $4, 
         low_balance_alerts = $5, 
         study_reminders = $6,
         updated_at = CURRENT_TIMESTAMP
       RETURNING *`,
      [user_id, notifications, dark_mode, auto_ride_suggestions, low_balance_alerts, study_reminders]
    );
    
    res.json({ success: true, data: result.rows[0] });
  } catch (error) {
    console.error('Error saving settings:', error);
    res.status(500).json({ success: false, error: 'Failed to save settings' });
  }
});

module.exports = router;