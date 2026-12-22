<<<<<<< HEAD
const express = require('express');

const app = express();

const PORT = 5000;

app.use(express.json());

app.get('/', (req, res) => {
    res.send('Tamper-Evident Log Service API is running!');
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
=======
// Server Entry Point
// Run with: npm run dev

require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const helmet = require('helmet');
const cors = require('cors');

// Import and connect to database
const connectDB = require('./config/db');

const app = express();

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());

// Import routes
const logRoutes = require('./routes/logRoutes');

// Routes
app.use('/api/logs', logRoutes);

// Health check route
app.get('/', (req, res) => {
  res.json({ message: 'Tamper-Evident Log Service API is running' });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Connect to DB and start server
const startServer = async () => {
  try {
    await connectDB();
    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Failed to connect to MongoDB and start server', error);
    process.exit(1);
  }
};

startServer();
>>>>>>> origin/master
