const express = require('express');
const router = express.Router();
const { db, saveDb } = require('../database');

router.get('/routes', (req, res) => {
  try {
    const routes = db.prepare('SELECT * FROM bus_routes ORDER BY route_name').all();
    res.json(routes);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.get('/routes/:id', (req, res) => {
  try {
    const route = db.prepare('SELECT * FROM bus_routes WHERE id = ?').get(req.params.id);
    if (!route) return res.status(404).json({ error: 'Route not found' });
    const students = db.prepare(
      `SELECT s.*, ba.pickup_point FROM bus_assignments ba
       JOIN students s ON ba.student_id = s.id
       WHERE ba.route_id = ? AND ba.status = 'active'`
    ).all(req.params.id);
    res.json({ ...route, students });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.post('/routes', (req, res) => {
  try {
    const { route_name, bus_number, driver_name, driver_phone, pickup_time, drop_time, route_details, capacity } = req.body;
    const result = db.prepare(
      `INSERT INTO bus_routes (route_name, bus_number, driver_name, driver_phone, pickup_time, drop_time, route_details, capacity)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(route_name, bus_number, driver_name, driver_phone, pickup_time, drop_time, route_details, capacity);
    saveDb();
    const route = db.prepare('SELECT * FROM bus_routes WHERE id = ?').get(result.lastInsertRowid);
    res.json(route);
  } catch (err) { res.status(400).json({ error: err.message }); }
});

router.put('/routes/:id', (req, res) => {
  try {
    const { route_name, bus_number, driver_name, driver_phone, pickup_time, drop_time, route_details, capacity, status } = req.body;
    db.prepare(
      `UPDATE bus_routes SET route_name=?, bus_number=?, driver_name=?, driver_phone=?, pickup_time=?, drop_time=?, route_details=?, capacity=?, status=? WHERE id=?`
    ).run(route_name, bus_number, driver_name, driver_phone, pickup_time, drop_time, route_details, capacity, status, req.params.id);
    saveDb();
    const route = db.prepare('SELECT * FROM bus_routes WHERE id = ?').get(req.params.id);
    res.json(route);
  } catch (err) { res.status(400).json({ error: err.message }); }
});

router.post('/assign', (req, res) => {
  try {
    const { student_id, route_id, pickup_point } = req.body;
    const result = db.prepare(
      'INSERT INTO bus_assignments (student_id, route_id, pickup_point) VALUES (?, ?, ?)'
    ).run(student_id, route_id, pickup_point);
    saveDb();
    // Update student bus info
    db.prepare('UPDATE students SET bus_service = 1, bus_route = ? WHERE id = ?').run(route_id, student_id);
    saveDb();
    res.json({ message: 'Student assigned to bus route' });
  } catch (err) { res.status(400).json({ error: err.message }); }
});

router.post('/unassign', (req, res) => {
  try {
    const { student_id, route_id } = req.body;
    db.prepare("UPDATE bus_assignments SET status = 'inactive' WHERE student_id = ? AND route_id = ?").run(student_id, route_id);
    saveDb();
    db.prepare('UPDATE students SET bus_service = 0, bus_route = NULL WHERE id = ?').run(student_id);
    saveDb();
    res.json({ message: 'Student removed from bus route' });
  } catch (err) { res.status(400).json({ error: err.message }); }
});

router.delete('/routes/:id', (req, res) => {
  try {
    db.prepare("UPDATE bus_assignments SET status = 'inactive' WHERE route_id = ?").run(req.params.id);
    saveDb();
    db.prepare('DELETE FROM bus_routes WHERE id = ?').run(req.params.id);
    saveDb();
    res.json({ message: 'Route deleted' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
