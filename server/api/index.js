const app = require('../src/app');
const connectDB = require('../src/config/db');

// Reuse the MongoDB connection across warm serverless invocations.
let connectionPromise = global.__gymMongoConnection;
if (!connectionPromise) {
  connectionPromise = connectDB().catch((err) => {
    global.__gymMongoConnection = null;
    throw err;
  });
  global.__gymMongoConnection = connectionPromise;
}

module.exports = async (req, res) => {
  try {
    await connectionPromise;
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error('Database connection failed:', err.message);
    res.statusCode = 503;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: 'Database unavailable' }));
    return;
  }
  return app(req, res);
};
