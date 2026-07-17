import React, { useState, useEffect } from 'react';
import { api } from '../api';
import { toast } from 'react-toastify';
import { HiPlus, HiSearch, HiPencil, HiTrash } from 'react-icons/hi';

export default function Students() {
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState('');
  const [filterClass, setFilterClass] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editStudent, setEditStudent] = useState(null);
  const [form, setForm] = useState({
    admission_no: '', first_name: '', last_name: '', date_of_birth: '', gender: 'male',
    class_name: 'Grade 1', section: 'A', parent_name: '', parent_phone: '', parent_email: '',
    address: '', bus_service: false, bus_route: ''
  });

  const load = async () => {
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    if (filterClass) params.set('class_name', filterClass);
    const data = await api.get(`/students?${params}`);
    setStudents(data);
  };

  useEffect(() => { load(); }, [search, filterClass]);

  const openNew = () => {
    setEditStudent(null);
    setForm({ admission_no: '', first_name: '', last_name: '', date_of_birth: '', gender: 'male', class_name: 'Grade 1', section: 'A', parent_name: '', parent_phone: '', parent_email: '', address: '', bus_service: false, bus_route: '' });
    setShowModal(true);
  };

  const openEdit = (s) => {
    setEditStudent(s);
    setForm({ admission_no: s.admission_no, first_name: s.first_name, last_name: s.last_name, date_of_birth: s.date_of_birth || '', gender: s.gender || 'male', class_name: s.class_name, section: s.section || 'A', parent_name: s.parent_name || '', parent_phone: s.parent_phone || '', parent_email: s.parent_email || '', address: s.address || '', bus_service: !!s.bus_service, bus_route: s.bus_route || '' });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editStudent) {
        await api.put(`/students/${editStudent.id}`, { ...form, status: editStudent.status });
        toast.success('Student updated');
      } else {
        await api.post('/students', form);
        toast.success('Student registered');
      }
      setShowModal(false);
      load();
    } catch (err) { toast.error(err.message); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this student?')) return;
    try {
      await api.delete(`/students/${id}`);
      toast.success('Student deleted');
      load();
    } catch (err) { toast.error(err.message); }
  };

  const classOptions = ['Grade 1', 'Grade 2', 'Grade 3', 'Grade 4', 'Grade 5', 'Grade 6', 'Grade 7', 'Grade 8', 'Grade 9'];

  return (
    <div>
      <div className="search-bar">
        <div className="search-input">
          <HiSearch />
          <input placeholder="Search students..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <select className="form-control" style={{ width: 'auto', minWidth: 140 }} value={filterClass} onChange={e => setFilterClass(e.target.value)}>
          <option value="">All Classes</option>
          {classOptions.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
        <button className="btn btn-primary" onClick={openNew}><HiPlus /> Register Student</button>
      </div>

      <div className="card">
        <div className="card-header">
          <h3>Students ({students.length})</h3>
        </div>
        <div className="card-body" style={{ padding: 0 }}>
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Adm No.</th><th>Name</th><th>Class</th><th>Gender</th><th>Parent</th><th>Phone</th><th>Bus</th><th>Status</th><th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {students.map(s => (
                  <tr key={s.id}>
                    <td><strong>{s.admission_no}</strong></td>
                    <td>{s.first_name} {s.last_name}</td>
                    <td>{s.class_name} {s.section}</td>
                    <td><span className={`badge ${s.gender === 'male' ? 'badge-info' : 'badge-purple'}`}>{s.gender}</span></td>
                    <td>{s.parent_name}</td>
                    <td>{s.parent_phone}</td>
                    <td>{s.bus_service ? <span className="badge badge-success">Yes</span> : <span className="badge badge-gray">No</span>}</td>
                    <td><span className={`badge ${s.status === 'active' ? 'badge-success' : s.status === 'graduated' ? 'badge-info' : 'badge-danger'}`}>{s.status}</span></td>
                    <td>
                      <button className="btn btn-outline btn-sm" onClick={() => openEdit(s)} style={{ marginRight: 6 }}><HiPencil /></button>
                      <button className="btn btn-danger btn-sm" onClick={() => handleDelete(s.id)}><HiTrash /></button>
                    </td>
                  </tr>
                ))}
                {students.length === 0 && <tr><td colSpan={9} className="empty-state">No students found</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{editStudent ? 'Edit Student' : 'Register New Student'}</h3>
              <button className="modal-close" onClick={() => setShowModal(false)}>&times;</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-row">
                  <div className="form-group">
                    <label>Admission No.</label>
                    <input className="form-control" value={form.admission_no} onChange={e => setForm({...form, admission_no: e.target.value})} required disabled={!!editStudent} />
                  </div>
                  <div className="form-group">
                    <label>Gender</label>
                    <select className="form-control" value={form.gender} onChange={e => setForm({...form, gender: e.target.value})}>
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                    </select>
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>First Name</label>
                    <input className="form-control" value={form.first_name} onChange={e => setForm({...form, first_name: e.target.value})} required />
                  </div>
                  <div className="form-group">
                    <label>Last Name</label>
                    <input className="form-control" value={form.last_name} onChange={e => setForm({...form, last_name: e.target.value})} required />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Date of Birth</label>
                    <input type="date" className="form-control" value={form.date_of_birth} onChange={e => setForm({...form, date_of_birth: e.target.value})} />
                  </div>
                  <div className="form-group">
                    <label>Class</label>
                    <select className="form-control" value={form.class_name} onChange={e => setForm({...form, class_name: e.target.value})}>
                      {classOptions.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Section</label>
                    <select className="form-control" value={form.section} onChange={e => setForm({...form, section: e.target.value})}>
                      <option>A</option><option>B</option><option>C</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Parent Name</label>
                    <input className="form-control" value={form.parent_name} onChange={e => setForm({...form, parent_name: e.target.value})} />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Parent Phone</label>
                    <input className="form-control" value={form.parent_phone} onChange={e => setForm({...form, parent_phone: e.target.value})} />
                  </div>
                  <div className="form-group">
                    <label>Parent Email</label>
                    <input type="email" className="form-control" value={form.parent_email} onChange={e => setForm({...form, parent_email: e.target.value})} />
                  </div>
                </div>
                <div className="form-group">
                  <label>Address</label>
                  <input className="form-control" value={form.address} onChange={e => setForm({...form, address: e.target.value})} />
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>
                      <input type="checkbox" checked={form.bus_service} onChange={e => setForm({...form, bus_service: e.target.checked})} style={{ marginRight: 6 }} />
                      Bus Service
                    </label>
                  </div>
                  <div className="form-group">
                    <label>Bus Route</label>
                    <select className="form-control" value={form.bus_route} onChange={e => setForm({...form, bus_route: e.target.value})}>
                      <option value="">None</option>
                      <option value="Route A">Route A - Central/Wuse</option>
                      <option value="Route B">Route B - Gwarinpa</option>
                      <option value="Route C">Route C - Maitama</option>
                    </select>
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-outline" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">{editStudent ? 'Update' : 'Register'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
