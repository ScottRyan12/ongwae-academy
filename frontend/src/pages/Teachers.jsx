import React, { useState, useEffect } from 'react';
import { api } from '../api';
import { toast } from 'react-toastify';
import { HiPlus, HiSearch, HiPencil, HiTrash } from 'react-icons/hi';

export default function Teachers() {
  const [teachers, setTeachers] = useState([]);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editTeacher, setEditTeacher] = useState(null);
  const [form, setForm] = useState({
    employee_id: '', first_name: '', last_name: '', subject: 'Mathematics',
    phone: '', email: '', qualification: '', join_date: '', salary: ''
  });

  const load = async () => {
    const params = search ? `?search=${search}` : '';
    const data = await api.get(`/teachers${params}`);
    setTeachers(data);
  };

  useEffect(() => { load(); }, [search]);

  const openNew = () => {
    setEditTeacher(null);
    setForm({ employee_id: '', first_name: '', last_name: '', subject: 'Mathematics', phone: '', email: '', qualification: '', join_date: '', salary: '' });
    setShowModal(true);
  };

  const openEdit = (t) => {
    setEditTeacher(t);
    setForm({ employee_id: t.employee_id, first_name: t.first_name, last_name: t.last_name, subject: t.subject || '', phone: t.phone || '', email: t.email || '', qualification: t.qualification || '', join_date: t.join_date || '', salary: t.salary || '' });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editTeacher) {
        await api.put(`/teachers/${editTeacher.id}`, { ...form, status: editTeacher.status });
        toast.success('Teacher updated');
      } else {
        await api.post('/teachers', form);
        toast.success('Teacher added');
      }
      setShowModal(false);
      load();
    } catch (err) { toast.error(err.message); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this teacher?')) return;
    try { await api.delete(`/teachers/${id}`); toast.success('Teacher deleted'); load(); } catch (err) { toast.error(err.message); }
  };

  const subjects = ['Mathematics', 'English Language', 'Science', 'Social Studies', 'Civic Education', 'Computer Science', 'Agricultural Science', 'French', 'Home Economics', 'Fine Arts'];

  return (
    <div>
      <div className="search-bar">
        <div className="search-input">
          <HiSearch />
          <input placeholder="Search teachers..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <button className="btn btn-primary" onClick={openNew}><HiPlus /> Add Teacher</button>
      </div>

      <div className="card">
        <div className="card-header"><h3>Teachers ({teachers.length})</h3></div>
        <div className="card-body" style={{ padding: 0 }}>
          <div className="table-wrapper">
            <table>
              <thead>
                <tr><th>ID</th><th>Name</th><th>Subject</th><th>Phone</th><th>Email</th><th>Qualification</th><th>Salary</th><th>Status</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {teachers.map(t => (
                  <tr key={t.id}>
                    <td><strong>{t.employee_id}</strong></td>
                    <td>{t.first_name} {t.last_name}</td>
                    <td><span className="badge badge-info">{t.subject}</span></td>
                    <td>{t.phone}</td>
                    <td>{t.email}</td>
                    <td>{t.qualification}</td>
                    <td>KES {t.salary ? Number(t.salary).toLocaleString() : '-'}</td>
                    <td><span className={`badge ${t.status === 'active' ? 'badge-success' : 'badge-danger'}`}>{t.status}</span></td>
                    <td>
                      <button className="btn btn-outline btn-sm" onClick={() => openEdit(t)} style={{ marginRight: 6 }}><HiPencil /></button>
                      <button className="btn btn-danger btn-sm" onClick={() => handleDelete(t.id)}><HiTrash /></button>
                    </td>
                  </tr>
                ))}
                {teachers.length === 0 && <tr><td colSpan={9} className="empty-state">No teachers found</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{editTeacher ? 'Edit Teacher' : 'Add New Teacher'}</h3>
              <button className="modal-close" onClick={() => setShowModal(false)}>&times;</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-row">
                  <div className="form-group"><label>Employee ID</label><input className="form-control" value={form.employee_id} onChange={e => setForm({...form, employee_id: e.target.value})} required disabled={!!editTeacher} /></div>
                  <div className="form-group"><label>Subject</label>
                    <select className="form-control" value={form.subject} onChange={e => setForm({...form, subject: e.target.value})}>
                      {subjects.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group"><label>First Name</label><input className="form-control" value={form.first_name} onChange={e => setForm({...form, first_name: e.target.value})} required /></div>
                  <div className="form-group"><label>Last Name</label><input className="form-control" value={form.last_name} onChange={e => setForm({...form, last_name: e.target.value})} required /></div>
                </div>
                <div className="form-row">
                  <div className="form-group"><label>Phone</label><input className="form-control" value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} /></div>
                  <div className="form-group"><label>Email</label><input type="email" className="form-control" value={form.email} onChange={e => setForm({...form, email: e.target.value})} /></div>
                </div>
                <div className="form-row">
                  <div className="form-group"><label>Qualification</label><input className="form-control" value={form.qualification} onChange={e => setForm({...form, qualification: e.target.value})} /></div>
                  <div className="form-group"><label>Salary (KES )</label><input type="number" className="form-control" value={form.salary} onChange={e => setForm({...form, salary: e.target.value})} /></div>
                </div>
                <div className="form-group"><label>Join Date</label><input type="date" className="form-control" value={form.join_date} onChange={e => setForm({...form, join_date: e.target.value})} /></div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-outline" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">{editTeacher ? 'Update' : 'Add Teacher'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
