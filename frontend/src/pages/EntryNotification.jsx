import React, { useState, useEffect } from 'react';
import { api } from '../api';
import { toast } from 'react-toastify';
import { MdLogin, MdLogout } from 'react-icons/md';

export default function EntryNotification() {
  const [students, setStudents] = useState([]);
  const [logs, setLogs] = useState([]);
  const [todayLogs, setTodayLogs] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [entryType, setEntryType] = useState('entry');
  const [filterDate, setFilterDate] = useState(new Date().toISOString().split('T')[0]);

  const load = async () => {
    const data = await api.get('/students');
    setStudents(data);
    const t = await api.get('/entry-logs/today');
    setTodayLogs(t);
    const all = await api.get(`/entry-logs?date=${filterDate}`);
    setLogs(all);
  };

  useEffect(() => { load(); }, [filterDate]);

  const filteredStudents = search
    ? students.filter(s => `${s.first_name} ${s.last_name} ${s.admission_no}`.toLowerCase().includes(search.toLowerCase()))
    : students;

  const logEntry = async (student, type) => {
    const now = new Date();
    const time = now.toTimeString().slice(0, 5);
    const date = now.toISOString().split('T')[0];
    try {
      const result = await api.post('/entry-logs', {
        student_id: student.id,
        entry_type: type,
        time,
        date,
      });
      toast.success(`${student.first_name} ${student.last_name} - ${type === 'entry' ? '🟢 Entry' : '🔴 Exit'} logged & parent notified`);
      setSelectedStudent(null);
      load();
    } catch (err) { toast.error(err.message); }
  };

  return (
    <div>
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon green"><MdLogin /></div>
          <div className="stat-info">
            <h4>{todayLogs.filter(l => l.entry_type === 'entry').length}</h4>
            <p>Entered Today</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon red"><MdLogout /></div>
          <div className="stat-info">
            <h4>{todayLogs.filter(l => l.entry_type === 'exit').length}</h4>
            <p>Exited Today</p>
          </div>
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <h3>Student Entry/Exit Scanner</h3>
          </div>
          <div className="card-body">
            <div className="form-group">
              <label>Search Student</label>
              <input className="form-control" placeholder="Type student name or admission number..." value={search} onChange={e => setSearch(e.target.value)} />
            </div>

            <div style={{ maxHeight: 300, overflowY: 'auto', border: '1px solid var(--border)', borderRadius: 8 }}>
              {filteredStudents.map(s => (
                <div key={s.id} style={{
                  padding: '12px 16px',
                  borderBottom: '1px solid var(--border)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  cursor: 'pointer',
                  background: selectedStudent?.id === s.id ? '#f0f7ff' : 'white',
                }} onClick={() => setSelectedStudent(s)}>
                  <div>
                    <strong style={{ fontSize: 14 }}>{s.first_name} {s.last_name}</strong>
                    <p style={{ fontSize: 12, color: 'var(--text-light)' }}>{s.admission_no} | {s.class_name} {s.section}</p>
                  </div>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button className="btn btn-success btn-sm" onClick={(e) => { e.stopPropagation(); logEntry(s, 'entry'); }} title="Log Entry">
                      <MdLogin /> Entry
                    </button>
                    <button className="btn btn-danger btn-sm" onClick={(e) => { e.stopPropagation(); logEntry(s, 'exit'); }} title="Log Exit">
                      <MdLogout /> Exit
                    </button>
                  </div>
                </div>
              ))}
              {filteredStudents.length === 0 && <div className="empty-state"><p>No students found</p></div>}
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3>Entry Log</h3>
            <input type="date" className="form-control" style={{ width: 'auto' }} value={filterDate} onChange={e => setFilterDate(e.target.value)} />
          </div>
          <div className="card-body" style={{ padding: 0 }}>
            <div className="table-wrapper" style={{ maxHeight: 400, overflowY: 'auto' }}>
              <table>
                <thead><tr><th>Time</th><th>Student</th><th>Class</th><th>Type</th><th>Parent Notified</th><th>By</th></tr></thead>
                <tbody>
                  {logs.map(l => (
                    <tr key={l.id}>
                      <td><strong>{l.time}</strong></td>
                      <td>{l.first_name} {l.last_name}</td>
                      <td>{l.class_name}</td>
                      <td>
                        <span className={`badge ${l.entry_type === 'entry' ? 'badge-success' : 'badge-danger'}`} style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                          {l.entry_type === 'entry' ? '🟢' : '🔴'} {l.entry_type}
                        </span>
                      </td>
                      <td>{l.notified_parent ? <span className="badge badge-success">Yes</span> : <span className="badge badge-gray">No</span>}</td>
                      <td>{l.logged_by || '-'}</td>
                    </tr>
                  ))}
                  {logs.length === 0 && <tr><td colSpan={6} className="empty-state">No entries for this date</td></tr>}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {selectedStudent && (
        <div className="card" style={{ marginTop: 24, border: '2px solid var(--primary)' }}>
          <div className="card-body" style={{ textAlign: 'center', padding: 32 }}>
            <div style={{ width: 80, height: 80, borderRadius: '50%', background: 'var(--primary)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, fontWeight: 800, margin: '0 auto 16px' }}>
              {selectedStudent.first_name[0]}{selectedStudent.last_name[0]}
            </div>
            <h3 style={{ fontSize: 20, fontWeight: 700 }}>{selectedStudent.first_name} {selectedStudent.last_name}</h3>
            <p style={{ color: 'var(--text-light)', marginBottom: 8 }}>{selectedStudent.admission_no} | {selectedStudent.class_name} {selectedStudent.section}</p>
            <p style={{ color: 'var(--text-light)', fontSize: 13, marginBottom: 20 }}>Parent: {selectedStudent.parent_name} ({selectedStudent.parent_phone})</p>
            <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
              <button className="btn btn-success" style={{ padding: '12px 32px', fontSize: 15 }} onClick={() => logEntry(selectedStudent, 'entry')}>
                <MdLogin /> Log Entry
              </button>
              <button className="btn btn-danger" style={{ padding: '12px 32px', fontSize: 15 }} onClick={() => logEntry(selectedStudent, 'exit')}>
                <MdLogout /> Log Exit
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
