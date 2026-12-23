require('dotenv').config();
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const connectDB = require('./config/db');
const logRoutes = require('./routes/logRoutes');

if (!process.env.API_KEY) {
  console.error('API_KEY is not set. Copy .env.example to .env and set it.');
  process.exit(1);
}

const app = express();
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use('/api/logs', logRoutes);
app.get('/', (req, res) => res.json({ message: 'Tamper-Evident Log Service API is running' }));
app.use((req, res) => res.status(404).json({ error: 'Route not found' }));
app.use((err, req, res, next) => {
  console.error(err);
  const status = err.status || 500;
  res.status(status).json({ error: status < 500 ? err.message : 'Something went wrong' });
});

connectDB().then(() => {
  const port = process.env.PORT || 5000;
  app.listen(port, () => console.log(`Server running on port ${port}`));
});
