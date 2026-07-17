import React, { useState, useEffect } from 'react';
import { api } from '../api';
import { toast } from 'react-toastify';
import { HiPlus, HiCurrencyDollar, HiSearch } from 'react-icons/hi';

export default function Fees() {
  const [fees, setFees] = useState([]);
  const [summary, setSummary] = useState(null);
  const [students, setStudents] = useState([]);
  const [filterStatus, setFilterStatus] = useState('');
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [payModal, setPayModal] = useState(null);
  const [form, setForm] = useState({ student_id: '', fee_type: 'Tuition', amount: '', due_date: '', term: 'First Term', academic_year: '2025/2026', notes: '' });
  const [payForm, setPayForm] = useState({ paid_amount: '', payment_method: 'Cash', receipt_no: '' });

  const load = async () => {
    const params = new URLSearchParams();
    if (filterStatus) params.set('status', filterStatus);
    const data = await api.get(`/fees?${params}`);
    setFees(data);
    const s = await api.get('/fees/summary');
    setSummary(s);
  };

  useEffect(() => {
    api.get('/students').then(setStudents).catch(() => {});
    load();
  }, [filterStatus]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/fees', { ...form, amount: Number(form.amount) });
      toast.success('Fee record created');
      setShowModal(false);
      load();
    } catch (err) { toast.error(err.message); }
  };

  const handlePay = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/fees/${payModal.id}/pay`, { ...payForm, paid_amount: Number(payForm.paid_amount) });
      toast.success('Payment recorded');
      setPayModal(null);
      load();
    } catch (err) { toast.error(err.message); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this fee record?')) return;
    try { await api.delete(`/fees/${id}`); toast.success('Deleted'); load(); } catch (err) { toast.error(err.message); }
  };

  return (
    <div>
      {summary && (
        <div className="stats-grid">
          <div className="stat-card"><div className="stat-icon green"><HiCurrencyDollar /></div><div className="stat-info"><h4>KES {Number(summary.totalCollected).toLocaleString()}</h4><p>Total Collected</p></div></div>
          <div className="stat-card"><div className="stat-icon red"><HiCurrencyDollar /></div><div className="stat-info"><h4>KES {Number(summary.totalPending).toLocaleString()}</h4><p>Total Pending</p></div></div>
          <div className="stat-card"><div className="stat-icon green"><span style={{ fontSize: 20 }}>✓</span></div><div className="stat-info"><h4>{summary.paidCount}</h4><p>Fully Paid</p></div></div>
          <div className="stat-card"><div className="stat-icon yellow"><span style={{ fontSize: 20 }}>⏰</span></div><div className="stat-info"><h4>{summary.partialCount + summary.unpaidCount}</h4><p>Unpaid/Partial</p></div></div>
        </div>
      )}

      <div className="search-bar">
        <select className="form-control" style={{ width: 'auto', minWidth: 140 }} value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
          <option value="">All Status</option>
          <option value="paid">Paid</option>
          <option value="partial">Partial</option>
          <option value="unpaid">Unpaid</option>
        </select>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}><HiPlus /> Create Fee Record</button>
      </div>

      <div className="card">
        <div className="card-header"><h3>Fee Records ({fees.length})</h3></div>
        <div className="card-body" style={{ padding: 0 }}>
          <div className="table-wrapper">
            <table>
              <thead><tr><th>Student</th><th>Adm No.</th><th>Class</th><th>Fee Type</th><th>Amount</th><th>Paid</th><th>Balance</th><th>Term</th><th>Status</th><th>Actions</th></tr></thead>
              <tbody>
                {fees.map(f => (
                  <tr key={f.id}>
                    <td>{f.first_name} {f.last_name}</td>
                    <td>{f.admission_no}</td>
                    <td>{f.class_name}</td>
                    <td>{f.fee_type}</td>
                    <td>KES {Number(f.amount).toLocaleString()}</td>
                    <td>KES {Number(f.paid_amount).toLocaleString()}</td>
                    <td><strong>KES {Number(f.amount - f.paid_amount).toLocaleString()}</strong></td>
                    <td>{f.term}</td>
                    <td><span className={`badge ${f.status === 'paid' ? 'badge-success' : f.status === 'partial' ? 'badge-warning' : 'badge-danger'}`}>{f.status}</span></td>
                    <td>
                      {f.status !== 'paid' && <button className="btn btn-success btn-sm" onClick={() => { setPayModal(f); setPayForm({ paid_amount: '', payment_method: 'Cash', receipt_no: '' }); }} style={{ marginRight: 4 }}>Pay</button>}
                      <button className="btn btn-danger btn-sm" onClick={() => handleDelete(f.id)}>Delete</button>
                    </td>
                  </tr>
                ))}
                {fees.length === 0 && <tr><td colSpan={10} className="empty-state">No fee records</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header"><h3>Create Fee Record</h3><button className="modal-close" onClick={() => setShowModal(false)}>&times;</button></div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label>Student</label>
                  <select className="form-control" value={form.student_id} onChange={e => setForm({...form, student_id: e.target.value})} required>
                    <option value="">Select Student</option>
                    {students.map(s => <option key={s.id} value={s.id}>{s.first_name} {s.last_name} ({s.admission_no})</option>)}
                  </select>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Fee Type</label>
                    <select className="form-control" value={form.fee_type} onChange={e => setForm({...form, fee_type: e.target.value})}>
                      <option>Tuition</option><option>Development Levy</option><option>Bus Fee</option><option>Exam Fee</option><option>Library Fee</option><option>PTA Levy</option>
                    </select>
                  </div>
                  <div className="form-group"><label>Amount (KES )</label><input type="number" className="form-control" value={form.amount} onChange={e => setForm({...form, amount: e.target.value})} required /></div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Term</label>
                    <select className="form-control" value={form.term} onChange={e => setForm({...form, term: e.target.value})}>
                      <option>First Term</option><option>Second Term</option><option>Third Term</option>
                    </select>
                  </div>
                  <div className="form-group"><label>Academic Year</label><input className="form-control" value={form.academic_year} onChange={e => setForm({...form, academic_year: e.target.value})} /></div>
                </div>
                <div className="form-group"><label>Due Date</label><input type="date" className="form-control" value={form.due_date} onChange={e => setForm({...form, due_date: e.target.value})} /></div>
                <div className="form-group"><label>Notes</label><input className="form-control" value={form.notes} onChange={e => setForm({...form, notes: e.target.value})} /></div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-outline" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Create</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {payModal && (
        <div className="modal-overlay" onClick={() => setPayModal(null)}>
          <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 400 }}>
            <div className="modal-header"><h3>Record Payment</h3><button className="modal-close" onClick={() => setPayModal(null)}>&times;</button></div>
            <form onSubmit={handlePay}>
              <div className="modal-body">
                <div style={{ padding: 14, background: '#f8fafc', borderRadius: 8, marginBottom: 16 }}>
                  <p style={{ fontSize: 13 }}><strong>Student:</strong> {payModal.first_name} {payModal.last_name}</p>
                  <p style={{ fontSize: 13 }}><strong>Total:</strong> KES {Number(payModal.amount).toLocaleString()}</p>
                  <p style={{ fontSize: 13 }}><strong>Paid:</strong> KES {Number(payModal.paid_amount).toLocaleString()}</p>
                  <p style={{ fontSize: 13 }}><strong>Balance:</strong> KES {Number(payModal.amount - payModal.paid_amount).toLocaleString()}</p>
                </div>
                <div className="form-group"><label>Payment Amount (KES )</label><input type="number" className="form-control" value={payForm.paid_amount} onChange={e => setPayForm({...payForm, paid_amount: e.target.value})} required max={payModal.amount - payModal.paid_amount} /></div>
                <div className="form-group">
                  <label>Payment Method</label>
                  <select className="form-control" value={payForm.payment_method} onChange={e => setPayForm({...payForm, payment_method: e.target.value})}>
                    <option>Cash</option><option>Bank Transfer</option><option>Online</option><option>POS</option><option>Check</option>
                  </select>
                </div>
                <div className="form-group"><label>Receipt No.</label><input className="form-control" value={payForm.receipt_no} onChange={e => setPayForm({...payForm, receipt_no: e.target.value})} /></div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-outline" onClick={() => setPayModal(null)}>Cancel</button>
                <button type="submit" className="btn btn-success">Record Payment</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
