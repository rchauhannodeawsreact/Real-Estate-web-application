const fs = require('fs');
const path = require('path');

const DATA_DIR = process.env.DATA_DIR
  ? path.resolve(process.env.DATA_DIR)
  : path.join(__dirname, 'data');

// Ensure data directory exists and is private
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true, mode: 0o700 });
}

/**
 * Secure JSON file database helper
 * - Files live only in /data (never served publicly)
 * - Atomic writes (write to temp then rename)
 * - Simple in-memory cache + disk persistence
 */

const cache = {};

function getFilePath(name) {
  // Prevent path traversal
  const safeName = path.basename(name).replace(/[^a-zA-Z0-9_-]/g, '');
  return path.join(DATA_DIR, `${safeName}.json`);
}

function read(name, defaultValue = []) {
  if (cache[name] !== undefined) {
    return cache[name];
  }

  const filePath = getFilePath(name);

  try {
    if (fs.existsSync(filePath)) {
      const raw = fs.readFileSync(filePath, 'utf8');
      const data = JSON.parse(raw);
      cache[name] = data;
      return data;
    }
  } catch (err) {
    console.error(`Error reading ${name}.json:`, err.message);
  }

  // File doesn't exist or is corrupted → use default and save it
  cache[name] = defaultValue;
  write(name, defaultValue);
  return defaultValue;
}

function write(name, data) {
  const filePath = getFilePath(name);
  const tempPath = filePath + '.tmp';

  try {
    // Atomic write: write to temp file first, then rename
    fs.writeFileSync(tempPath, JSON.stringify(data, null, 2), { mode: 0o600 });
    fs.renameSync(tempPath, filePath);
    cache[name] = data;
    return true;
  } catch (err) {
    console.error(`Error writing ${name}.json:`, err.message);
    // Clean up temp file if it exists
    try { fs.unlinkSync(tempPath); } catch (_) {}
    return false;
  }
}

function update(name, updater) {
  const current = read(name);
  const updated = typeof updater === 'function' ? updater(current) : updater;
  write(name, updated);
  return updated;
}

module.exports = { read, write, update, DATA_DIR };
