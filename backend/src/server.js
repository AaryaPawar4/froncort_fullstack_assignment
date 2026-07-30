require('dotenv').config();
require('./models');
const app = require('./app');
const { connectDB } = require('./config/db');
const { startDigestWorker } = require('./workers/digest.worker');

const PORT = process.env.PORT || 4000;

process.on('unhandledRejection', (reason) => {
  console.error('[unhandledRejection]', reason);
});

process.on('uncaughtException', (err) => {
  console.error('[uncaughtException]', err);
});

const start = async () => {
  await connectDB();
  startDigestWorker();

  const server = app.listen(PORT, () => {
    console.log(`Backend running on http://localhost:${PORT}`);
  });

  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.error(
        `\nPort ${PORT} is already in use.\n` +
        'Stop the other backend process first (Ctrl+C in the other terminal),\n' +
        'or run only "npm run dev" from the project root — not backend and root at the same time.\n'
      );
      process.exit(1);
    }
    console.error('Server error:', err);
    process.exit(1);
  });
};

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
