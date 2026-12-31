require('dotenv').config();

const REQUIRED_IN_PRODUCTION = ['MONGO_URI', 'JWT_SECRET'];
const PLACEHOLDER_SECRETS = new Set([
  'change-this-to-a-long-random-secret',
  'secret',
  'changeme',
  'your-secret-key',
]);

const nodeEnv = String(process.env.NODE_ENV || 'development').trim().toLowerCase();
const isProduction = nodeEnv === 'production';

const fail = (message) => {
  // Fail fast with a clear message instead of crashing later at runtime.
  // eslint-disable-next-line no-console
  console.error(`[config] ${message}`);
  process.exit(1);
};

const parseOrigins = (raw) =>
  String(raw || '')
    .split(',')
    .map((origin) => origin.trim().replace(/\/$/, ''))
    .filter(Boolean);

const parsePort = (raw, fallback) => {
  const port = Number.parseInt(raw, 10);
  if (Number.isNaN(port) || port < 1 || port > 65535) return fallback;
  return port;
};

const parseTrustProxy = (raw, production) => {
  if (raw === undefined || raw === '') return production ? 1 : false;
  if (raw === 'false' || raw === '0') return false;
  if (raw === 'true') return true;
  const numeric = Number.parseInt(raw, 10);
  return Number.isNaN(numeric) ? raw : numeric;
};

const mongoUri = String(process.env.MONGO_URI || '').trim();
const jwtSecret = String(process.env.JWT_SECRET || '').trim();
const jwtExpire = String(process.env.JWT_EXPIRE || '7d').trim() || '7d';

if (isProduction) {
  for (const key of REQUIRED_IN_PRODUCTION) {
    const value = String(process.env[key] || '').trim();
    if (!value) fail(`${key} is required when NODE_ENV=production`);
  }
  if (PLACEHOLDER_SECRETS.has(jwtSecret.toLowerCase()) || jwtSecret.includes('change-this')) {
    fail('JWT_SECRET must be replaced with a strong random secret in production');
  }
  if (jwtSecret.length < 32) {
    fail('JWT_SECRET must be at least 32 characters long in production');
  }
  if (/localhost|127\.0\.0\.1/i.test(mongoUri)) {
    // eslint-disable-next-line no-console
    console.warn('[config] MONGO_URI points to localhost in production. Verify this is intentional.');
  }
}

if (!mongoUri) {
  fail('MONGO_URI is required. Copy server/.env.example to server/.env and configure it.');
}

if (!jwtSecret) {
  fail('JWT_SECRET is required. Copy server/.env.example to server/.env and configure it.');
}

const defaultDevOrigins = isProduction
  ? []
  : ['http://localhost:3000', 'http://localhost:3001', 'http://127.0.0.1:3000', 'http://127.0.0.1:3001'];

const corsOrigins = parseOrigins(
  process.env.CORS_ORIGINS || process.env.CLIENT_URL || defaultDevOrigins.join(',')
);

module.exports = {
  nodeEnv,
  isProduction,
  isDevelopment: nodeEnv === 'development',
  port: parsePort(process.env.PORT, 5000),
  mongoUri,
  jwtSecret,
  jwtExpire,
  corsOrigins,
  bodyLimit: process.env.BODY_LIMIT || '1mb',
  trustProxy: parseTrustProxy(process.env.TRUST_PROXY, isProduction),
  uploadsDir:
    process.env.UPLOADS_DIR ||
    (process.env.VERCEL
      ? '/tmp/uploads'
      : require('path').join(__dirname, '../../uploads')),
};
