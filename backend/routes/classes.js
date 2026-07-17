const express = require('express');
const router = express.Router();
const { db, saveDb } = require('../database');

router.get('/', (req, res) => {
  try {
    const classes = db.prepare(
      `SELECT c.*, t.first_name || ' ' || t.last_name as teacher_name
       FROM classes c LEFT JOIN teachers t ON c.teacher_id = t.id ORDER BY c.name`
    ).all();
    res.json(classes);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.post('/', (req, res) => {
  try {
    const { name, section, teacher_id, capacity } = req.body;
    const result = db.prepare(
      'INSERT INTO classes (name, section, teacher_id, capacity) VALUES (?, ?, ?, ?)'
    ).run(name, section, teacher_id, capacity || 40);
    saveDb();
    const cls = db.prepare('SELECT * FROM classes WHERE id = ?').get(result.lastInsertRowid);
    res.json(cls);
  } catch (err) { res.status(400).json({ error: err.message }); }
});

router.delete('/:id', (req, res) => {
  try {
    db.prepare('DELETE FROM classes WHERE id = ?').run(req.params.id);
    saveDb();
    res.json({ message: 'Class deleted' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
