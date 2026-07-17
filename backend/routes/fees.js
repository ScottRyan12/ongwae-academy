const express = require('express');
const router = express.Router();
const { db, saveDb } = require('../database');

router.get('/', (req, res) => {
  try {
    const { student_id, status, term, academic_year } = req.query;
    let query = `SELECT f.*, s.first_name, s.last_name, s.admission_no, s.class_name
                 FROM fees f JOIN students s ON f.student_id = s.id WHERE 1=1`;
    const params = [];
    if (student_id) { query += ' AND f.student_id = ?'; params.push(student_id); }
    if (status) { query += ' AND f.status = ?'; params.push(status); }
    if (term) { query += ' AND f.term = ?'; params.push(term); }
    if (academic_year) { query += ' AND f.academic_year = ?'; params.push(academic_year); }
    query += ' ORDER BY f.created_at DESC';
    const fees = db.prepare(query).all(...params);
    res.json(fees);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.get('/summary', (req, res) => {
  try {
    const totalCollected = db.prepare("SELECT COALESCE(SUM(paid_amount),0) as total FROM fees").get().total;
    const totalPending = db.prepare("SELECT COALESCE(SUM(amount - paid_amount),0) as total FROM fees WHERE status != 'paid'").get().total;
    const totalStudents = db.prepare("SELECT COUNT(DISTINCT student_id) as count FROM fees").get().count;
    const paidCount = db.prepare("SELECT COUNT(*) as count FROM fees WHERE status = 'paid'").get().count;
    const unpaidCount = db.prepare("SELECT COUNT(*) as count FROM fees WHERE status = 'unpaid'").get().count;
    const partialCount = db.prepare("SELECT COUNT(*) as count FROM fees WHERE status = 'partial'").get().count;
    res.json({ totalCollected, totalPending, totalStudents, paidCount, unpaidCount, partialCount });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.post('/', (req, res) => {
  try {
    const { student_id, fee_type, amount, due_date, term, academic_year, notes } = req.body;
    const result = db.prepare(
      `INSERT INTO fees (student_id, fee_type, amount, due_date, term, academic_year, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    ).run(student_id, fee_type, amount, due_date, term, academic_year, notes);
    saveDb();
    const fee = db.prepare('SELECT * FROM fees WHERE id = ?').get(result.lastInsertRowid);
    res.json(fee);
  } catch (err) { res.status(400).json({ error: err.message }); }
});

router.post('/:id/pay', (req, res) => {
  try {
    const { paid_amount, payment_method, receipt_no } = req.body;
    const fee = db.prepare('SELECT * FROM fees WHERE id = ?').get(req.params.id);
    if (!fee) return res.status(404).json({ error: 'Fee record not found' });
    const newPaid = fee.paid_amount + paid_amount;
    const newStatus = newPaid >= fee.amount ? 'paid' : 'partial';
    db.prepare(
      `UPDATE fees SET paid_amount=?, status=?, payment_date=date('now'), payment_method=?, receipt_no=? WHERE id=?`
    ).run(newPaid, newStatus, payment_method, receipt_no, req.params.id);
    saveDb();
    const updated = db.prepare('SELECT * FROM fees WHERE id = ?').get(req.params.id);
    res.json(updated);
  } catch (err) { res.status(400).json({ error: err.message }); }
});

router.delete('/:id', (req, res) => {
  try {
    db.prepare('DELETE FROM fees WHERE id = ?').run(req.params.id);
    saveDb();
    res.json({ message: 'Fee record deleted' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
