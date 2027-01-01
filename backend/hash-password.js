'use strict';

const crypto = require('node:crypto');
const password = process.argv[2];

if (!password || password.length < 8) {
  console.error('Usage: node backend/hash-password.js "<strong-password-min-8-chars>"');
  process.exit(1);
}

const salt = crypto.randomBytes(16).toString('hex');
const hash = crypto.scryptSync(password, salt, 64, { N: 16384, r: 8, p: 1 }).toString('hex');
console.log(`ADMIN_PASSWORD_HASH=scrypt$${salt}$${hash}`);
