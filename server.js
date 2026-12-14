const express = require('express');
const path = require('path');

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';
const ROOT = __dirname;

const BLOCKED_PATHS = new Set([
  '/server.js',
  '/package.json',
  '/package-lock.json',
  '/metadata.json',
]);

app.use((req, res, next) => {
  const normalized = path.posix.normalize(req.path).toLowerCase();
  if (
    BLOCKED_PATHS.has(normalized) ||
    normalized === '/node_modules' ||
    normalized.startsWith('/node_modules/')
  ) {
    return res.status(404).end();
  }
  next();
});

app.use(
  express.static(ROOT, {
    index: 'index.html',
    dotfiles: 'ignore',
  })
);

app.listen(PORT, HOST, () => {
  console.log(`Learning Hub server listening on http://${HOST}:${PORT}`);
});
