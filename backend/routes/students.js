const express = require('express');
const router = express.Router();
const { db, saveDb } = require('../database');

router.get('/', (req, res) => {
  try {
    const { search, class_name, status } = req.query;
    let query = 'SELECT * FROM students WHERE 1=1';
    const params = [];
    if (search) { query += ' AND (first_name LIKE ? OR last_name LIKE ? OR admission_no LIKE ?)'; params.push(`%${search}%`, `%${search}%`, `%${search}%`); }
    if (class_name) { query += ' AND class_name = ?'; params.push(class_name); }
    if (status) { query += ' AND status = ?'; params.push(status); }
    query += ' ORDER BY created_at DESC';
    const students = db.prepare(query).all(...params);
    res.json(students);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.get('/:id', (req, res) => {
  try {
    const student = db.prepare('SELECT * FROM students WHERE id = ?').get(req.params.id);
    if (!student) return res.status(404).json({ error: 'Student not found' });
    res.json(student);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.post('/', (req, res) => {
  try {
    const { admission_no, first_name, last_name, date_of_birth, gender, class_name, section, parent_name, parent_phone, parent_email, address, bus_service, bus_route } = req.body;
    const result = db.prepare(
      `INSERT INTO students (admission_no, first_name, last_name, date_of_birth, gender, class_name, section, parent_name, parent_phone, parent_email, address, bus_service, bus_route)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(admission_no, first_name, last_name, date_of_birth, gender, class_name, section, parent_name, parent_phone, parent_email, address, bus_service ? 1 : 0, bus_route);
    saveDb();
    const student = db.prepare('SELECT * FROM students WHERE id = ?').get(result.lastInsertRowid);
    res.json(student);
  } catch (err) { res.status(400).json({ error: err.message }); }
});

router.put('/:id', (req, res) => {
  try {
    const { first_name, last_name, date_of_birth, gender, class_name, section, parent_name, parent_phone, parent_email, address, bus_service, bus_route, status } = req.body;
    db.prepare(
      `UPDATE students SET first_name=?, last_name=?, date_of_birth=?, gender=?, class_name=?, section=?, parent_name=?, parent_phone=?, parent_email=?, address=?, bus_service=?, bus_route=?, status=? WHERE id=?`
    ).run(first_name, last_name, date_of_birth, gender, class_name, section, parent_name, parent_phone, parent_email, address, bus_service ? 1 : 0, bus_route, status, req.params.id);
    saveDb();
    const student = db.prepare('SELECT * FROM students WHERE id = ?').get(req.params.id);
    res.json(student);
  } catch (err) { res.status(400).json({ error: err.message }); }
});

router.delete('/:id', (req, res) => {
  try {
    db.prepare('DELETE FROM students WHERE id = ?').run(req.params.id);
    saveDb();
    res.json({ message: 'Student deleted' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
