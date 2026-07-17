const express = require('express');
const router = express.Router();
const { db, saveDb } = require('../database');

router.get('/', (req, res) => {
  try {
    const { date, class_name, student_id } = req.query;
    let query = `SELECT a.*, s.first_name, s.last_name, s.admission_no, s.class_name
                 FROM attendance a JOIN students s ON a.student_id = s.id WHERE 1=1`;
    const params = [];
    if (date) { query += ' AND a.date = ?'; params.push(date); }
    if (class_name) { query += ' AND s.class_name = ?'; params.push(class_name); }
    if (student_id) { query += ' AND a.student_id = ?'; params.push(student_id); }
    query += ' ORDER BY a.date DESC, s.first_name';
    const attendance = db.prepare(query).all(...params);
    res.json(attendance);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.get('/stats', (req, res) => {
  try {
    const { student_id, class_name, month, year } = req.query;
    let query = `SELECT a.status, COUNT(*) as count
                 FROM attendance a JOIN students s ON a.student_id = s.id WHERE 1=1`;
    const params = [];
    if (student_id) { query += ' AND a.student_id = ?'; params.push(student_id); }
    if (class_name) { query += ' AND s.class_name = ?'; params.push(class_name); }
    if (month && year) { query += ` AND strftime('%m', a.date) = ? AND strftime('%Y', a.date) = ?`; params.push(month, year); }
    query += ' GROUP BY a.status';
    const stats = db.prepare(query).all(...params);
    res.json(stats);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.post('/', (req, res) => {
  try {
    const { attendance } = req.body;
    const insert = db.prepare(
      `INSERT OR REPLACE INTO attendance (student_id, date, status, remarks, marked_by)
       VALUES (?, ?, ?, ?, ?)`
    );
    const tx = db.transaction(() => {
      for (const a of attendance) {
        insert.run(a.student_id, a.date, a.status, a.remarks || null, a.marked_by || null);
      }
    });
    tx();
    saveDb();
    res.json({ message: 'Attendance recorded' });
  } catch (err) { res.status(400).json({ error: err.message }); }
});

router.get('/student/:studentId', (req, res) => {
  try {
    const attendance = db.prepare(
      `SELECT * FROM attendance WHERE student_id = ? ORDER BY date DESC LIMIT 30`
    ).all(req.params.studentId);
    res.json(attendance);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
