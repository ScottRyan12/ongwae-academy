const express = require('express');
const router = express.Router();
const { db, saveDb } = require('../database');

router.get('/', (req, res) => {
  try {
    const { class_name, subject, term } = req.query;
    let query = 'SELECT * FROM exams WHERE 1=1';
    const params = [];
    if (class_name) { query += ' AND class_name = ?'; params.push(class_name); }
    if (subject) { query += ' AND subject = ?'; params.push(subject); }
    if (term) { query += ' AND term = ?'; params.push(term); }
    query += ' ORDER BY date DESC';
    const exams = db.prepare(query).all(...params);
    res.json(exams);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.get('/:id', (req, res) => {
  try {
    const exam = db.prepare('SELECT * FROM exams WHERE id = ?').get(req.params.id);
    if (!exam) return res.status(404).json({ error: 'Exam not found' });
    const results = db.prepare(
      `SELECT er.*, s.first_name, s.last_name, s.admission_no
       FROM exam_results er JOIN students s ON er.student_id = s.id
       WHERE er.exam_id = ? ORDER BY er.marks_obtained DESC`
    ).all(req.params.id);
    res.json({ ...exam, results });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.post('/', (req, res) => {
  try {
    const { name, subject, class_name, date, total_marks, pass_marks, term, academic_year } = req.body;
    const result = db.prepare(
      `INSERT INTO exams (name, subject, class_name, date, total_marks, pass_marks, term, academic_year)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(name, subject, class_name, date, total_marks, pass_marks, term, academic_year);
    saveDb();
    const exam = db.prepare('SELECT * FROM exams WHERE id = ?').get(result.lastInsertRowid);
    res.json(exam);
  } catch (err) { res.status(400).json({ error: err.message }); }
});

router.post('/:id/results', (req, res) => {
  try {
    const { results } = req.body;
    const exam = db.prepare('SELECT * FROM exams WHERE id = ?').get(req.params.id);
    if (!exam) return res.status(404).json({ error: 'Exam not found' });
    const insert = db.prepare(
      `INSERT OR REPLACE INTO exam_results (exam_id, student_id, marks_obtained, grade, remarks)
       VALUES (?, ?, ?, ?, ?)`
    );
    const tx = db.transaction(() => {
      for (const r of results) {
        const pct = (r.marks_obtained / exam.total_marks) * 100;
        let grade = 'F';
        if (pct >= 90) grade = 'A+';
        else if (pct >= 80) grade = 'A';
        else if (pct >= 70) grade = 'B';
        else if (pct >= 60) grade = 'C';
        else if (pct >= 50) grade = 'D';
        else if (pct >= 40) grade = 'E';
        insert.run(req.params.id, r.student_id, r.marks_obtained, grade, r.remarks || null);
      }
    });
    tx();
    saveDb();
    res.json({ message: 'Results saved' });
  } catch (err) { res.status(400).json({ error: err.message }); }
});

router.delete('/:id', (req, res) => {
  try {
    db.prepare('DELETE FROM exam_results WHERE exam_id = ?').run(req.params.id);
    db.prepare('DELETE FROM exams WHERE id = ?').run(req.params.id);
    saveDb();
    res.json({ message: 'Exam deleted' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
