import React, { useState, useEffect } from 'react';
import { api } from '../api';
import { toast } from 'react-toastify';

export default function Attendance() {
  const [students, setStudents] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [stats, setStats] = useState([]);
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [filterClass, setFilterClass] = useState('');
  const [records, setRecords] = useState({});

  const load = async () => {
    const params = new URLSearchParams();
    if (date) params.set('date', date);
    if (filterClass) params.set('class_name', filterClass);
    const data = await api.get(`/attendance?${params}`);
    setAttendance(data);
    const allStudents = await api.get(`/students`);
    setStudents(allStudents);
    const st = await api.get(`/attendance/stats?month=${date.slice(5,7)}&year=${date.slice(0,4)}`);
    setStats(st);
  };

  useEffect(() => { load(); }, [date, filterClass]);

  const filteredStudents = filterClass ? students.filter(s => s.class_name === filterClass && s.status === 'active') : students.filter(s => s.status === 'active');

  useEffect(() => {
    const existing = {};
    attendance.forEach(a => { existing[a.student_id] = a.status; });
    setRecords(existing);
  }, [attendance]);

  const setRecord = (studentId, status) => {
    setRecords(prev => ({ ...prev, [studentId]: status }));
  };

  const saveAttendance = async () => {
    const attendanceData = filteredStudents.map(s => ({
      student_id: s.id,
      date,
      status: records[s.id] || 'present',
    }));
    try {
      await api.post('/attendance', { attendance: attendanceData });
      toast.success('Attendance saved');
      load();
    } catch (err) { toast.error(err.message); }
  };

  const classes = ['Grade 1', 'Grade 2', 'Grade 3', 'Grade 4', 'Grade 5', 'Grade 6', 'Grade 7', 'Grade 8', 'Grade 9'];
  const statusColors = { present: 'badge-success', absent: 'badge-danger', late: 'badge-warning', excused: 'badge-gray' };

  const totalPresent = attendance.filter(a => a.status === 'present').length;
  const totalAbsent = attendance.filter(a => a.status === 'absent').length;
  const totalLate = attendance.filter(a => a.status === 'late').length;

  return (
    <div>
      <div className="stats-grid">
        <div className="stat-card"><div className="stat-icon green"><span style={{ fontSize: 20 }}>✓</span></div><div className="stat-info"><h4>{totalPresent}</h4><p>Present</p></div></div>
        <div className="stat-card"><div className="stat-icon red"><span style={{ fontSize: 20 }}>✗</span></div><div className="stat-info"><h4>{totalAbsent}</h4><p>Absent</p></div></div>
        <div className="stat-card"><div className="stat-icon yellow"><span style={{ fontSize: 20 }}>⏰</span></div><div className="stat-info"><h4>{totalLate}</h4><p>Late</p></div></div>
      </div>

      <div className="search-bar">
        <div className="form-group" style={{ margin: 0 }}>
          <input type="date" className="form-control" value={date} onChange={e => setDate(e.target.value)} />
        </div>
        <select className="form-control" style={{ width: 'auto', minWidth: 140 }} value={filterClass} onChange={e => setFilterClass(e.target.value)}>
          <option value="">All Classes</option>
          {classes.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
        <button className="btn btn-primary" onClick={saveAttendance}>Save Attendance</button>
      </div>

      <div className="card">
        <div className="card-header"><h3>Mark Attendance - {date}</h3></div>
        <div className="card-body" style={{ padding: 0 }}>
          <div className="table-wrapper">
            <table>
              <thead><tr><th>#</th><th>Student</th><th>Adm No.</th><th>Class</th><th>Status</th></tr></thead>
              <tbody>
                {filteredStudents.map((s, i) => (
                  <tr key={s.id}>
                    <td>{i + 1}</td>
                    <td><strong>{s.first_name} {s.last_name}</strong></td>
                    <td>{s.admission_no}</td>
                    <td>{s.class_name} {s.section}</td>
                    <td>
                      <div style={{ display: 'flex', gap: 4 }}>
                        {['present', 'absent', 'late', 'excused'].map(status => (
                          <button key={status} className={`btn btn-sm ${records[s.id] === status ? (statusColors[status] === 'badge-success' ? 'btn-success' : statusColors[status] === 'badge-danger' ? 'btn-danger' : 'btn-primary') : 'btn-outline'}`}
                            onClick={() => setRecord(s.id, status)} style={{ textTransform: 'capitalize' }}>
                            {status}
                          </button>
                        ))}
                      </div>
                    </td>
                  </tr>
                ))}
                {filteredStudents.length === 0 && <tr><td colSpan={5} className="empty-state">No students found</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {attendance.length > 0 && (
        <div className="card" style={{ marginTop: 24 }}>
          <div className="card-header"><h3>Recorded Attendance</h3></div>
          <div className="card-body" style={{ padding: 0 }}>
            <div className="table-wrapper">
              <table>
                <thead><tr><th>Student</th><th>Adm No.</th><th>Class</th><th>Status</th><th>Remarks</th></tr></thead>
                <tbody>
                  {attendance.map(a => (
                    <tr key={a.id}>
                      <td>{a.first_name} {a.last_name}</td>
                      <td>{a.admission_no}</td>
                      <td>{a.class_name}</td>
                      <td><span className={`badge ${statusColors[a.status]}`}>{a.status}</span></td>
                      <td>{a.remarks || '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
