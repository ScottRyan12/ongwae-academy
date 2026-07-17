const express = require('express');
const router = express.Router();
const { db, saveDb } = require('../database');

router.get('/', (req, res) => {
  try {
    const { user_id, type } = req.query;
    let query = 'SELECT * FROM notifications WHERE 1=1';
    const params = [];
    if (user_id) { query += ' AND (user_id = ? OR user_id IS NULL)'; params.push(user_id); }
    if (type) { query += ' AND type = ?'; params.push(type); }
    query += ' ORDER BY created_at DESC';
    const notifications = db.prepare(query).all(...params);
    res.json(notifications);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.get('/unread/:userId', (req, res) => {
  try {
    const count = db.prepare(
      'SELECT COUNT(*) as count FROM notifications WHERE (user_id = ? OR user_id IS NULL) AND is_read = 0'
    ).get(req.params.userId);
    res.json(count);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.post('/', (req, res) => {
  try {
    const { user_id, title, message, type } = req.body;
    const result = db.prepare(
      'INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, ?)'
    ).run(user_id || null, title, message, type || 'info');
    saveDb();
    const notification = db.prepare('SELECT * FROM notifications WHERE id = ?').get(result.lastInsertRowid);
    res.json(notification);
  } catch (err) { res.status(400).json({ error: err.message }); }
});

router.post('/entry-alert', (req, res) => {
  try {
    const { student_id, entry_type, time, date } = req.body;
    const student = db.prepare('SELECT * FROM students WHERE id = ?').get(student_id);
    if (!student) return res.status(404).json({ error: 'Student not found' });

    db.prepare(
      `INSERT INTO entry_logs (student_id, entry_type, time, date, notified_parent) VALUES (?, ?, ?, ?, 1)`
    ).run(student_id, entry_type, time, date);
    saveDb();

    const notifType = entry_type === 'entry' ? 'Student Entry' : 'Student Exit';
    const msg = `${student.first_name} ${student.last_name} has ${entry_type === 'entry' ? 'entered' : 'exited'} the school at ${time} on ${date}`;

    // Notify parents via notification
    db.prepare(
      `INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, 'entry')`
    ).run(null, `🏫 ${notifType}: ${student.first_name}`, msg);
    saveDb();

    // Find parent user and create targeted notification
    if (student.parent_email) {
      const parentUser = db.prepare('SELECT id FROM users WHERE email = ?').get(student.parent_email);
      if (parentUser) {
        db.prepare(
          `INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, 'entry')`
        ).run(parentUser.id, `🏫 ${notifType}: ${student.first_name}`, msg);
        saveDb();
      }
    }

    res.json({ message: 'Entry logged and parent notified', student: student.first_name + ' ' + student.last_name });
  } catch (err) { res.status(400).json({ error: err.message }); }
});

router.put('/:id/read', (req, res) => {
  try {
    db.prepare('UPDATE notifications SET is_read = 1 WHERE id = ?').run(req.params.id);
    saveDb();
    res.json({ message: 'Marked as read' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.post('/read-all', (req, res) => {
  try {
    const { user_id } = req.body;
    db.prepare('UPDATE notifications SET is_read = 1 WHERE user_id = ? OR user_id IS NULL').run(user_id);
    saveDb();
    res.json({ message: 'All notifications marked as read' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.delete('/:id', (req, res) => {
  try {
    db.prepare('DELETE FROM notifications WHERE id = ?').run(req.params.id);
    saveDb();
    res.json({ message: 'Notification deleted' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
