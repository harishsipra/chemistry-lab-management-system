const path = require('path');
const dotenv = require('dotenv');

if (!process.env.VERCEL) {
  dotenv.config({ path: path.join(__dirname, '..', '.env') });
}

const app = require('../app');

module.exports = app;
