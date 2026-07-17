const express = require('express');
const cors = require('cors');
const path = require('path');
const { db, initDatabase } = require('./database');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

async function start() {
  await initDatabase();
  console.log('Database initialized');

  app.use('/api/auth', require('./routes/auth'));
  app.use('/api/students', require('./routes/students'));
  app.use('/api/teachers', require('./routes/teachers'));
  app.use('/api/fees', require('./routes/fees'));
  app.use('/api/exams', require('./routes/exams'));
  app.use('/api/attendance', require('./routes/attendance'));
  app.use('/api/messages', require('./routes/messages'));
  app.use('/api/notifications', require('./routes/notifications'));
  app.use('/api/bus', require('./routes/bus'));
  app.use('/api/entry-logs', require('./routes/entryLogs'));
  app.use('/api/dashboard', require('./routes/dashboard'));
  app.use('/api/classes', require('./routes/classes'));

  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', school: 'Ongwae Academy' });
  });

  app.listen(PORT, () => {
    console.log(`🏫 Ongwae Academy SMS running on port ${PORT}`);
  });
}

start().catch(err => {
  console.error('Failed to start:', err);
  process.exit(1);
});
