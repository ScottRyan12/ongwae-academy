import React, { useState, useEffect } from 'react';
import { api } from '../api';
import { toast } from 'react-toastify';
import { HiPlus, HiTrash } from 'react-icons/hi';

export default function Exams() {
  const [exams, setExams] = useState([]);
  const [selectedExam, setSelectedExam] = useState(null);
  const [students, setStudents] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [resultEntries, setResultEntries] = useState([]);
  const [form, setForm] = useState({ name: '', subject: 'Mathematics', class_name: 'Grade 1', date: '', total_marks: 100, pass_marks: 40, term: 'First Term', academic_year: '2025/2026' });

  const load = async () => {
    const data = await api.get('/exams');
    setExams(data);
    const s = await api.get('/students');
    setStudents(s);
  };

  useEffect(() => { load(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/exams', { ...form, total_marks: Number(form.total_marks), pass_marks: Number(form.pass_marks) });
      toast.success('Exam created');
      setShowModal(false);
      load();
    } catch (err) { toast.error(err.message); }
  };

  const viewExam = async (exam) => {
    const data = await api.get(`/exams/${exam.id}`);
    setSelectedExam(data);
    // Pre-fill results for students in the exam's class
    const classStudents = students.filter(s => s.class_name === exam.class_name);
    const existing = data.results || [];
    const entries = classStudents.map(s => {
      const existingResult = existing.find(r => r.student_id === s.id);
      return {
        student_id: s.id,
        name: `${s.first_name} ${s.last_name}`,
        adm_no: s.admission_no,
        marks_obtained: existingResult ? existingResult.marks_obtained : '',
        grade: existingResult ? existingResult.grade : '-',
        remarks: existingResult ? existingResult.remarks : '',
      };
    });
    setResultEntries(entries);
    setShowResults(true);
  };

  const saveResults = async () => {
    try {
      const results = resultEntries.filter(r => r.marks_obtained !== '').map(r => ({
        student_id: r.student_id,
        marks_obtained: Number(r.marks_obtained),
        remarks: r.remarks,
      }));
      await api.post(`/exams/${selectedExam.id}/results`, { results });
      toast.success('Results saved');
      setShowResults(false);
      load();
    } catch (err) { toast.error(err.message); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this exam and all results?')) return;
    try { await api.delete(`/exams/${id}`); toast.success('Exam deleted'); load(); } catch (err) { toast.error(err.message); }
  };

  const subjects = ['Mathematics', 'English Language', 'Science', 'Social Studies', 'Civic Education', 'Computer Science', 'Agricultural Science'];
  const classes = ['Grade 1', 'Grade 2', 'Grade 3', 'Grade 4', 'Grade 5', 'Grade 6', 'Grade 7', 'Grade 8', 'Grade 9'];

  return (
    <div>
      <div className="search-bar">
        <button className="btn btn-primary" onClick={() => setShowModal(true)}><HiPlus /> Create Exam</button>
      </div>

      <div className="card">
        <div className="card-header"><h3>Examinations ({exams.length})</h3></div>
        <div className="card-body" style={{ padding: 0 }}>
          <div className="table-wrapper">
            <table>
              <thead><tr><th>Exam Name</th><th>Subject</th><th>Class</th><th>Date</th><th>Total</th><th>Pass</th><th>Term</th><th>Actions</th></tr></thead>
              <tbody>
                {exams.map(e => (
                  <tr key={e.id}>
                    <td><strong>{e.name}</strong></td>
                    <td><span className="badge badge-info">{e.subject}</span></td>
                    <td>{e.class_name}</td>
                    <td>{e.date}</td>
                    <td>{e.total_marks}</td>
                    <td>{e.pass_marks}</td>
                    <td>{e.term}</td>
                    <td>
                      <button className="btn btn-primary btn-sm" onClick={() => viewExam(e)} style={{ marginRight: 4 }}>Results</button>
                      <button className="btn btn-danger btn-sm" onClick={() => handleDelete(e.id)}><HiTrash /></button>
                    </td>
                  </tr>
                ))}
                {exams.length === 0 && <tr><td colSpan={8} className="empty-state">No exams</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header"><h3>Create New Exam</h3><button className="modal-close" onClick={() => setShowModal(false)}>&times;</button></div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-group"><label>Exam Name</label><input className="form-control" value={form.name} onChange={e => setForm({...form, name: e.target.value})} placeholder="e.g. First Terminal Exam" required /></div>
                <div className="form-row">
                  <div className="form-group"><label>Subject</label><select className="form-control" value={form.subject} onChange={e => setForm({...form, subject: e.target.value})}>{subjects.map(s => <option key={s}>{s}</option>)}</select></div>
                  <div className="form-group"><label>Class</label><select className="form-control" value={form.class_name} onChange={e => setForm({...form, class_name: e.target.value})}>{classes.map(c => <option key={c}>{c}</option>)}</select></div>
                </div>
                <div className="form-group"><label>Date</label><input type="date" className="form-control" value={form.date} onChange={e => setForm({...form, date: e.target.value})} required /></div>
                <div className="form-row">
                  <div className="form-group"><label>Total Marks</label><input type="number" className="form-control" value={form.total_marks} onChange={e => setForm({...form, total_marks: e.target.value})} /></div>
                  <div className="form-group"><label>Pass Marks</label><input type="number" className="form-control" value={form.pass_marks} onChange={e => setForm({...form, pass_marks: e.target.value})} /></div>
                </div>
                <div className="form-row">
                  <div className="form-group"><label>Term</label><select className="form-control" value={form.term} onChange={e => setForm({...form, term: e.target.value})}><option>First Term</option><option>Second Term</option><option>Third Term</option></select></div>
                  <div className="form-group"><label>Academic Year</label><input className="form-control" value={form.academic_year} onChange={e => setForm({...form, academic_year: e.target.value})} /></div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-outline" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Create Exam</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showResults && selectedExam && (
        <div className="modal-overlay" onClick={() => setShowResults(false)}>
          <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 700 }}>
            <div className="modal-header">
              <h3>{selectedExam.name} - {selectedExam.subject} ({selectedExam.class_name})</h3>
              <button className="modal-close" onClick={() => setShowResults(false)}>&times;</button>
            </div>
            <div className="modal-body">
              <div style={{ marginBottom: 12, fontSize: 13, color: 'var(--text-light)' }}>
                Total: {selectedExam.total_marks} | Pass: {selectedExam.pass_marks} | Date: {selectedExam.date}
              </div>
              <div className="table-wrapper">
                <table>
                  <thead><tr><th>Student</th><th>Adm No.</th><th>Marks</th><th>Grade</th><th>Remarks</th></tr></thead>
                  <tbody>
                    {resultEntries.map((r, i) => (
                      <tr key={r.student_id}>
                        <td>{r.name}</td>
                        <td>{r.adm_no}</td>
                        <td><input type="number" min="0" max={selectedExam.total_marks} className="form-control" style={{ width: 80, padding: '4px 8px' }} value={r.marks_obtained} onChange={e => {
                          const val = e.target.value;
                          const entries = [...resultEntries];
                          entries[i].marks_obtained = val;
                          const pct = val ? (Number(val) / selectedExam.total_marks) * 100 : 0;
                          let grade = '-';
                          if (pct >= 90) grade = 'A+';
                          else if (pct >= 80) grade = 'A';
                          else if (pct >= 70) grade = 'B';
                          else if (pct >= 60) grade = 'C';
                          else if (pct >= 50) grade = 'D';
                          else if (pct >= 40) grade = 'E';
                          else if (pct > 0) grade = 'F';
                          entries[i].grade = grade;
                          setResultEntries(entries);
                        }} /></td>
                        <td><span className={`badge ${r.marks_obtained && Number(r.marks_obtained) >= selectedExam.pass_marks ? 'badge-success' : r.marks_obtained ? 'badge-danger' : 'badge-gray'}`}>{r.grade}</span></td>
                        <td><input className="form-control" style={{ padding: '4px 8px', width: 120 }} value={r.remarks} onChange={e => { const entries = [...resultEntries]; entries[i].remarks = e.target.value; setResultEntries(entries); }} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setShowResults(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={saveResults}>Save Results</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
