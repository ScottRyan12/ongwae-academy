import React, { useState, useEffect, useContext } from 'react';
import { api } from '../api';
import { toast } from 'react-toastify';
import { HiPlus, HiTrash, HiMail, HiMailOpen } from 'react-icons/hi';
import { AuthContext } from '../App';

export default function Messages() {
  const { user } = useContext(AuthContext);
  const [messages, setMessages] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [selectedMsg, setSelectedMsg] = useState(null);
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState({ receiver_id: '', subject: '', content: '' });
  const [tab, setTab] = useState('inbox');

  const load = async () => {
    const data = await api.get(`/messages/?user_id=${user.id}`);
    setMessages(data);
    const allUsers = await api.get('/auth/me');
    // Get all users for sending (simplified - in production you'd have a users endpoint)
  };

  useEffect(() => { load(); }, []);

  const inbox = messages.filter(m => m.receiver_id === user.id);
  const sent = messages.filter(m => m.sender_id === user.id);
  const currentMessages = tab === 'inbox' ? inbox : sent;

  const openMsg = async (msg) => {
    setSelectedMsg(msg);
    if (!msg.is_read && msg.receiver_id === user.id) {
      await api.put(`/messages/${msg.id}/read`);
      load();
    }
  };

  const handleSend = async (e) => {
    e.preventDefault();
    try {
      await api.post('/messages', { ...form, sender_id: user.id, receiver_id: Number(form.receiver_id) });
      toast.success('Message sent');
      setShowModal(false);
      load();
    } catch (err) { toast.error(err.message); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this message?')) return;
    try { await api.delete(`/messages/${id}`); toast.success('Deleted'); setSelectedMsg(null); load(); } catch (err) { toast.error(err.message); }
  };

  return (
    <div>
      <div className="search-bar">
        <div style={{ display: 'flex', gap: 0, border: '1px solid var(--border)', borderRadius: 8, overflow: 'hidden' }}>
          <button className={`btn btn-sm ${tab === 'inbox' ? 'btn-primary' : 'btn-outline'}`} style={{ borderRadius: 0, border: 'none' }} onClick={() => setTab('inbox')}>
            <HiMail /> Inbox ({inbox.length})
          </button>
          <button className={`btn btn-sm ${tab === 'sent' ? 'btn-primary' : 'btn-outline'}`} style={{ borderRadius: 0, border: 'none' }} onClick={() => setTab('sent')}>
            <HiMailOpen /> Sent ({sent.length})
          </button>
        </div>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}><HiPlus /> Compose</button>
      </div>

      <div className="grid-2" style={{ gridTemplateColumns: selectedMsg ? '1fr 1.5fr' : '1fr' }}>
        <div className="card">
          <div className="card-body" style={{ padding: 0, maxHeight: 500, overflowY: 'auto' }}>
            {currentMessages.length === 0 ? (
              <div className="empty-state"><HiMail /><h4>No messages</h4><p>{tab === 'inbox' ? 'Your inbox is empty' : 'No sent messages'}</p></div>
            ) : currentMessages.map(m => (
              <div key={m.id} onClick={() => openMsg(m)}
                style={{ padding: '14px 18px', borderBottom: '1px solid var(--border)', cursor: 'pointer', background: selectedMsg?.id === m.id ? '#f0f7ff' : !m.is_read && m.receiver_id === user.id ? '#f8fafc' : 'white', transition: 'background 0.2s' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                  <strong style={{ fontSize: 13 }}>{tab === 'inbox' ? m.sender_name : m.receiver_name}</strong>
                  <span style={{ fontSize: 11, color: 'var(--text-light)' }}>{new Date(m.created_at).toLocaleDateString()}</span>
                </div>
                <h4 style={{ fontSize: 13, fontWeight: 600, marginBottom: 2 }}>{m.subject || 'No Subject'}</h4>
                <p style={{ fontSize: 12, color: 'var(--text-light)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{m.content}</p>
              </div>
            ))}
          </div>
        </div>

        {selectedMsg && (
          <div className="card">
            <div className="card-header">
              <div>
                <h3>{selectedMsg.subject || 'No Subject'}</h3>
                <p style={{ fontSize: 12, color: 'var(--text-light)' }}>
                  From: {selectedMsg.sender_name} ({selectedMsg.sender_role}) | {new Date(selectedMsg.created_at).toLocaleString()}
                </p>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button className="btn btn-danger btn-sm" onClick={() => handleDelete(selectedMsg.id)}><HiTrash /></button>
                <button className="btn btn-outline btn-sm" onClick={() => setSelectedMsg(null)}>&times;</button>
              </div>
            </div>
            <div className="card-body">
              <p style={{ fontSize: 14, lineHeight: 1.7 }}>{selectedMsg.content}</p>
            </div>
          </div>
        )}
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header"><h3>Compose Message</h3><button className="modal-close" onClick={() => setShowModal(false)}>&times;</button></div>
            <form onSubmit={handleSend}>
              <div className="modal-body">
                <div className="form-group">
                  <label>Recipient ID</label>
                  <input type="number" className="form-control" value={form.receiver_id} onChange={e => setForm({...form, receiver_id: e.target.value})} placeholder="Enter user ID" required />
                  <small style={{ fontSize: 11, color: 'var(--text-light)' }}>Admin=1, Teacher=2,3,4,5, Parent=6,7,8,9, Student=10</small>
                </div>
                <div className="form-group"><label>Subject</label><input className="form-control" value={form.subject} onChange={e => setForm({...form, subject: e.target.value})} /></div>
                <div className="form-group"><label>Message</label><textarea className="form-control" rows={5} value={form.content} onChange={e => setForm({...form, content: e.target.value})} required /></div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-outline" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Send Message</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
