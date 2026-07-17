const express = require('express');
const router = express.Router();
const { db, saveDb } = require('../database');

router.get('/', (req, res) => {
  try {
    const { user_id } = req.query;
    let query = `SELECT m.*, 
                   sender.full_name as sender_name, sender.role as sender_role,
                   receiver.full_name as receiver_name
                 FROM messages m
                 JOIN users sender ON m.sender_id = sender.id
                 JOIN users receiver ON m.receiver_id = receiver.id
                 WHERE 1=1`;
    const params = [];
    if (user_id) {
      query += ' AND (m.sender_id = ? OR m.receiver_id = ?)';
      params.push(user_id, user_id);
    }
    query += ' ORDER BY m.created_at DESC';
    const messages = db.prepare(query).all(...params);
    res.json(messages);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.get('/unread/:userId', (req, res) => {
  try {
    const count = db.prepare(
      'SELECT COUNT(*) as count FROM messages WHERE receiver_id = ? AND is_read = 0'
    ).get(req.params.userId);
    res.json(count);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.post('/', (req, res) => {
  try {
    const { sender_id, receiver_id, subject, content } = req.body;
    const result = db.prepare(
      'INSERT INTO messages (sender_id, receiver_id, subject, content) VALUES (?, ?, ?, ?)'
    ).run(sender_id, receiver_id, subject, content);
    saveDb();
    const message = db.prepare('SELECT * FROM messages WHERE id = ?').get(result.lastInsertRowid);
    res.json(message);
  } catch (err) { res.status(400).json({ error: err.message }); }
});

router.put('/:id/read', (req, res) => {
  try {
    db.prepare('UPDATE messages SET is_read = 1 WHERE id = ?').run(req.params.id);
    saveDb();
    res.json({ message: 'Marked as read' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.delete('/:id', (req, res) => {
  try {
    db.prepare('DELETE FROM messages WHERE id = ?').run(req.params.id);
    saveDb();
    res.json({ message: 'Message deleted' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
