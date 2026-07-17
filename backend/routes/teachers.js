const express = require('express');
const router = express.Router();
const { db, saveDb } = require('../database');

router.get('/', (req, res) => {
  try {
    const { search, subject } = req.query;
    let query = 'SELECT * FROM teachers WHERE 1=1';
    const params = [];
    if (search) { query += ' AND (first_name LIKE ? OR last_name LIKE ? OR employee_id LIKE ?)'; params.push(`%${search}%`, `%${search}%`, `%${search}%`); }
    if (subject) { query += ' AND subject = ?'; params.push(subject); }
    query += ' ORDER BY created_at DESC';
    const teachers = db.prepare(query).all(...params);
    res.json(teachers);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.get('/:id', (req, res) => {
  try {
    const teacher = db.prepare('SELECT * FROM teachers WHERE id = ?').get(req.params.id);
    if (!teacher) return res.status(404).json({ error: 'Teacher not found' });
    res.json(teacher);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.post('/', (req, res) => {
  try {
    const { employee_id, first_name, last_name, subject, phone, email, qualification, join_date, salary } = req.body;
    const result = db.prepare(
      `INSERT INTO teachers (employee_id, first_name, last_name, subject, phone, email, qualification, join_date, salary)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(employee_id, first_name, last_name, subject, phone, email, qualification, join_date, salary);
    saveDb();
    const teacher = db.prepare('SELECT * FROM teachers WHERE id = ?').get(result.lastInsertRowid);
    res.json(teacher);
  } catch (err) { res.status(400).json({ error: err.message }); }
});

router.put('/:id', (req, res) => {
  try {
    const { first_name, last_name, subject, phone, email, qualification, salary, status } = req.body;
    db.prepare(
      `UPDATE teachers SET first_name=?, last_name=?, subject=?, phone=?, email=?, qualification=?, salary=?, status=? WHERE id=?`
    ).run(first_name, last_name, subject, phone, email, qualification, salary, status, req.params.id);
    saveDb();
    const teacher = db.prepare('SELECT * FROM teachers WHERE id = ?').get(req.params.id);
    res.json(teacher);
  } catch (err) { res.status(400).json({ error: err.message }); }
});

router.delete('/:id', (req, res) => {
  try {
    db.prepare('DELETE FROM teachers WHERE id = ?').run(req.params.id);
    saveDb();
    res.json({ message: 'Teacher deleted' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
