const express = require('express');
const router = express.Router();
const { db, saveDb } = require('../database');

router.get('/', (req, res) => {
  try {
    const totalStudents = db.prepare("SELECT COUNT(*) as count FROM students WHERE status = 'active'").get().count;
    const totalTeachers = db.prepare("SELECT COUNT(*) as count FROM teachers WHERE status = 'active'").get().count;
    const totalClasses = db.prepare('SELECT COUNT(*) as count FROM classes').get().count;
    const totalFeesCollected = db.prepare('SELECT COALESCE(SUM(paid_amount),0) as total FROM fees').get().total;
    const totalFeesPending = db.prepare("SELECT COALESCE(SUM(amount - paid_amount),0) as total FROM fees WHERE status != 'paid'").get().total;
    const busStudents = db.prepare('SELECT COUNT(*) as count FROM students WHERE bus_service = 1').get().count;

    const today = new Date().toISOString().split('T')[0];
    const presentToday = db.prepare("SELECT COUNT(*) as count FROM attendance WHERE date = ? AND status = 'present'").get(today).count;
    const absentToday = db.prepare("SELECT COUNT(*) as count FROM attendance WHERE date = ? AND status = 'absent'").get(today).count;

    const recentEntries = db.prepare(
      `SELECT el.*, s.first_name, s.last_name FROM entry_logs el
       JOIN students s ON el.student_id = s.id ORDER BY el.created_at DESC LIMIT 5`
    ).all();

    const recentNotifications = db.prepare(
      'SELECT * FROM notifications ORDER BY created_at DESC LIMIT 5'
    ).all();

    const examCount = db.prepare('SELECT COUNT(*) as count FROM exams').get().count;

    const classStats = db.prepare(
      `SELECT class_name, COUNT(*) as count FROM students WHERE status = 'active' GROUP BY class_name ORDER BY class_name`
    ).all();

    const feeByMonth = db.prepare(
      `SELECT strftime('%Y-%m', payment_date) as month, SUM(paid_amount) as total
       FROM fees WHERE payment_date IS NOT NULL GROUP BY month ORDER BY month DESC LIMIT 6`
    ).all();

    const attendanceByStatus = db.prepare(
      `SELECT status, COUNT(*) as count FROM attendance WHERE date = ? GROUP BY status`
    ).all(today);

    res.json({
      totalStudents, totalTeachers, totalClasses,
      totalFeesCollected, totalFeesPending,
      busStudents, presentToday, absentToday,
      examCount, recentEntries, recentNotifications,
      classStats, feeByMonth, attendanceByStatus
    });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
