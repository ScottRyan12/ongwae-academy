const express = require('express');
const router = express.Router();
const { db, saveDb } = require('../database');

router.get('/', (req, res) => {
  try {
    const { date, student_id } = req.query;
    let query = `SELECT el.*, s.first_name, s.last_name, s.admission_no, s.class_name, s.parent_phone
                 FROM entry_logs el JOIN students s ON el.student_id = s.id WHERE 1=1`;
    const params = [];
    if (date) { query += ' AND el.date = ?'; params.push(date); }
    if (student_id) { query += ' AND el.student_id = ?'; params.push(student_id); }
    query += ' ORDER BY el.created_at DESC';
    const logs = db.prepare(query).all(...params);
    res.json(logs);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.post('/', (req, res) => {
  try {
    const { student_id, entry_type, time, date, logged_by, notes } = req.body;
    const result = db.prepare(
      `INSERT INTO entry_logs (student_id, entry_type, time, date, logged_by, notes) VALUES (?, ?, ?, ?, ?, ?)`
    ).run(student_id, entry_type, time, date, logged_by || null, notes || null);
    saveDb();

    const student = db.prepare('SELECT * FROM students WHERE id = ?').get(student_id);
    if (!student) return res.status(404).json({ error: 'Student not found' });

    // Auto-create notification for parent
    const entryLabel = entry_type === 'entry' ? 'entered' : 'exited';
    const emoji = entry_type === 'entry' ? '🟢' : '🔴';
    const notifMsg = `${emoji} ${student.first_name} ${student.last_name} (${student.admission_no}) has ${entryLabel} Ongwaeh Academy at ${time}`;

    // Global notification (visible to all admins/parents)
    db.prepare(
      `INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, 'entry')`
    ).run(null, `Student ${entry_type === 'entry' ? 'Entry' : 'Exit'} Notification`, notifMsg);
    saveDb();

    // Specific parent notification
    if (student.parent_email) {
      const parentUser = db.prepare('SELECT id FROM users WHERE email = ?').get(student.parent_email);
      if (parentUser) {
        db.prepare(
          `INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, 'entry')`
        ).run(parentUser.id, `Your child ${entry_type === 'entry' ? 'entered' : 'exited'} school`, notifMsg);
        saveDb();
      }
    }

    db.prepare('UPDATE entry_logs SET notified_parent = 1 WHERE id = ?').run(result.lastInsertRowid);
    saveDb();

    res.json({ message: 'Entry logged and parent notified', id: result.lastInsertRowid });
  } catch (err) { res.status(400).json({ error: err.message }); }
});

router.get('/today', (req, res) => {
  try {
    const today = new Date().toISOString().split('T')[0];
    const logs = db.prepare(
      `SELECT el.*, s.first_name, s.last_name, s.admission_no, s.class_name
       FROM entry_logs el JOIN students s ON el.student_id = s.id
       WHERE el.date = ? ORDER BY el.time DESC`
    ).all(today);
    res.json(logs);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
