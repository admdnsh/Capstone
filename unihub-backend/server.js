// unihub-backend/server.js - UPDATE THIS
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const app = express();

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100
});
app.use(limiter);

// Routes
app.use('/api/users', require('./routes/users'));
app.use('/api/settings', require('./routes/settings'));
app.use('/api/classes', require('./routes/classes'));
app.use('/api/rides', require('./routes/rides'));

// Health check
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: 'UniHub API is running',
    timestamp: new Date().toISOString(),
    clientIp: req.ip
  });
});

const PORT = process.env.PORT || 3001;

// IMPORTANT: Bind to 0.0.0.0 to accept connections from any IP
app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 UniHub backend running on port ${PORT}`);
  console.log(`📍 Local: http://localhost:${PORT}`);
  console.log(`📍 Network: http://192.168.68.64:${PORT}`);
  console.log(`📍 Health check: http://192.168.68.64:${PORT}/api/health`);
});