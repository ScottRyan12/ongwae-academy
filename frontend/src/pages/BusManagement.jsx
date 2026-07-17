import React, { useState, useEffect } from 'react';
import { api } from '../api';
import { toast } from 'react-toastify';
import { HiPlus, HiPencil, HiTrash } from 'react-icons/hi';
import { MdDirectionsBus } from 'react-icons/md';

export default function BusManagement() {
  const [routes, setRoutes] = useState([]);
  const [selectedRoute, setSelectedRoute] = useState(null);
  const [students, setStudents] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [showAssign, setShowAssign] = useState(false);
  const [editRoute, setEditRoute] = useState(null);
  const [form, setForm] = useState({ route_name: '', bus_number: '', driver_name: '', driver_phone: '', pickup_time: '07:00', drop_time: '15:30', route_details: '', capacity: 40 });
  const [assignForm, setAssignForm] = useState({ student_id: '', route_id: '', pickup_point: '' });

  const load = async () => {
    const data = await api.get('/bus/routes');
    setRoutes(data);
    const s = await api.get('/students');
    setStudents(s);
  };

  useEffect(() => { load(); }, []);

  const viewRoute = async (route) => {
    const data = await api.get(`/bus/routes/${route.id}`);
    setSelectedRoute(data);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editRoute) {
        await api.put(`/bus/routes/${editRoute.id}`, { ...form, status: editRoute.status });
        toast.success('Route updated');
      } else {
        await api.post('/bus/routes', { ...form, capacity: Number(form.capacity) });
        toast.success('Route created');
      }
      setShowModal(false);
      load();
    } catch (err) { toast.error(err.message); }
  };

  const openEdit = (route) => {
    setEditRoute(route);
    setForm({ route_name: route.route_name, bus_number: route.bus_number, driver_name: route.driver_name, driver_phone: route.driver_phone, pickup_time: route.pickup_time, drop_time: route.drop_time, route_details: route.route_details || '', capacity: route.capacity });
    setShowModal(true);
  };

  const handleAssign = async (e) => {
    e.preventDefault();
    try {
      await api.post('/bus/assign', { ...assignForm, student_id: Number(assignForm.student_id), route_id: Number(assignForm.route_id) });
      toast.success('Student assigned to bus');
      setShowAssign(false);
      if (selectedRoute) viewRoute(selectedRoute);
      load();
    } catch (err) { toast.error(err.message); }
  };

  const handleUnassign = async (studentId, routeId) => {
    try {
      await api.post('/bus/unassign', { student_id: studentId, route_id: routeId });
      toast.success('Student removed');
      if (selectedRoute) viewRoute(selectedRoute);
    } catch (err) { toast.error(err.message); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this route?')) return;
    try { await api.delete(`/bus/routes/${id}`); toast.success('Route deleted'); setSelectedRoute(null); load(); } catch (err) { toast.error(err.message); }
  };

  return (
    <div>
      <div className="search-bar">
        <button className="btn btn-primary" onClick={() => { setEditRoute(null); setForm({ route_name: '', bus_number: '', driver_name: '', driver_phone: '', pickup_time: '07:00', drop_time: '15:30', route_details: '', capacity: 40 }); setShowModal(true); }}><HiPlus /> Add Route</button>
      </div>

      <div className="stats-grid">
        {routes.map(r => (
          <div key={r.id} className="stat-card" style={{ cursor: 'pointer', border: selectedRoute?.id === r.id ? '2px solid var(--primary)' : undefined }}
            onClick={() => viewRoute(r)}>
            <div className="stat-icon blue"><MdDirectionsBus /></div>
            <div className="stat-info">
              <h4 style={{ fontSize: 16 }}>{r.route_name}</h4>
              <p>{r.bus_number} | {r.driver_name}</p>
              <p>Pickup: {r.pickup_time} | Drop: {r.drop_time}</p>
            </div>
            <button className="btn btn-outline btn-sm" onClick={(e) => { e.stopPropagation(); openEdit(r); }}><HiPencil /></button>
          </div>
        ))}
      </div>

      {selectedRoute && (
        <div className="card">
          <div className="card-header">
            <div>
              <h3>{selectedRoute.route_name} - Students</h3>
              <p style={{ fontSize: 12, color: 'var(--text-light)' }}>
                Bus: {selectedRoute.bus_number} | Driver: {selectedRoute.driver_name} ({selectedRoute.driver_phone}) | Capacity: {selectedRoute.capacity}
              </p>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button className="btn btn-primary btn-sm" onClick={() => { setAssignForm({ student_id: '', route_id: selectedRoute.id, pickup_point: '' }); setShowAssign(true); }}>Assign Student</button>
              <button className="btn btn-danger btn-sm" onClick={() => handleDelete(selectedRoute.id)}><HiTrash /></button>
            </div>
          </div>
          <div className="card-body" style={{ padding: 0 }}>
            <div className="table-wrapper">
              <table>
                <thead><tr><th>Student</th><th>Adm No.</th><th>Class</th><th>Pickup Point</th><th>Parent Phone</th><th>Action</th></tr></thead>
                <tbody>
                  {(selectedRoute.students || []).map(s => (
                    <tr key={s.id}>
                      <td><strong>{s.first_name} {s.last_name}</strong></td>
                      <td>{s.admission_no}</td>
                      <td>{s.class_name} {s.section}</td>
                      <td>{s.pickup_point}</td>
                      <td>{s.parent_phone}</td>
                      <td><button className="btn btn-danger btn-sm" onClick={() => handleUnassign(s.id, selectedRoute.id)}>Remove</button></td>
                    </tr>
                  ))}
                  {(!selectedRoute.students || selectedRoute.students.length === 0) && <tr><td colSpan={6} className="empty-state">No students assigned</td></tr>}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header"><h3>{editRoute ? 'Edit Route' : 'Add Bus Route'}</h3><button className="modal-close" onClick={() => setShowModal(false)}>&times;</button></div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-group"><label>Route Name</label><input className="form-control" value={form.route_name} onChange={e => setForm({...form, route_name: e.target.value})} required placeholder="e.g. Route A - Central/Wuse" /></div>
                <div className="form-row">
                  <div className="form-group"><label>Bus Number</label><input className="form-control" value={form.bus_number} onChange={e => setForm({...form, bus_number: e.target.value})} required /></div>
                  <div className="form-group"><label>Capacity</label><input type="number" className="form-control" value={form.capacity} onChange={e => setForm({...form, capacity: e.target.value})} /></div>
                </div>
                <div className="form-row">
                  <div className="form-group"><label>Driver Name</label><input className="form-control" value={form.driver_name} onChange={e => setForm({...form, driver_name: e.target.value})} required /></div>
                  <div className="form-group"><label>Driver Phone</label><input className="form-control" value={form.driver_phone} onChange={e => setForm({...form, driver_phone: e.target.value})} required /></div>
                </div>
                <div className="form-row">
                  <div className="form-group"><label>Pickup Time</label><input type="time" className="form-control" value={form.pickup_time} onChange={e => setForm({...form, pickup_time: e.target.value})} /></div>
                  <div className="form-group"><label>Drop Time</label><input type="time" className="form-control" value={form.drop_time} onChange={e => setForm({...form, drop_time: e.target.value})} /></div>
                </div>
                <div className="form-group"><label>Route Details</label><input className="form-control" value={form.route_details} onChange={e => setForm({...form, route_details: e.target.value})} placeholder="e.g. Stop 1 -> Stop 2 -> School" /></div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-outline" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">{editRoute ? 'Update' : 'Create Route'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showAssign && (
        <div className="modal-overlay" onClick={() => setShowAssign(false)}>
          <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 400 }}>
            <div className="modal-header"><h3>Assign Student to Route</h3><button className="modal-close" onClick={() => setShowAssign(false)}>&times;</button></div>
            <form onSubmit={handleAssign}>
              <div className="modal-body">
                <div className="form-group">
                  <label>Student</label>
                  <select className="form-control" value={assignForm.student_id} onChange={e => setAssignForm({...assignForm, student_id: e.target.value})} required>
                    <option value="">Select Student</option>
                    {students.filter(s => !s.bus_service).map(s => <option key={s.id} value={s.id}>{s.first_name} {s.last_name} ({s.admission_no})</option>)}
                  </select>
                </div>
                <div className="form-group"><label>Pickup Point</label><input className="form-control" value={assignForm.pickup_point} onChange={e => setAssignForm({...assignForm, pickup_point: e.target.value})} required placeholder="e.g. Central Mosque" /></div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-outline" onClick={() => setShowAssign(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Assign</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
