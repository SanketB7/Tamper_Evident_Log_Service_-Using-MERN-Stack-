const authenticateApiKey = (req, res, next) => {
  if (!process.env.API_KEY || req.get('Api-Key') !== process.env.API_KEY) {
    return res.status(401).json({ error: 'Missing or invalid API key' });
  }
  next();
};

module.exports = { authenticateApiKey };
