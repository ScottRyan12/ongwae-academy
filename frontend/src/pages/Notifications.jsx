import React, { useState, useEffect, useContext } from 'react';
import { api } from '../api';
import { toast } from 'react-toastify';
import { HiBell, HiCheck } from 'react-icons/hi';
import { AuthContext } from '../App';

export default function Notifications() {
  const { user } = useContext(AuthContext);
  const [notifications, setNotifications] = useState([]);
  const [filter, setFilter] = useState('');

  const load = async () => {
    const params = new URLSearchParams();
    if (user.id) params.set('user_id', user.id);
    if (filter) params.set('type', filter);
    const data = await api.get(`/notifications?${params}`);
    setNotifications(data);
  };

  useEffect(() => { load(); }, [filter]);

  const markRead = async (id) => {
    try { await api.put(`/notifications/${id}/read`); load(); } catch (err) { toast.error(err.message); }
  };

  const markAllRead = async () => {
    try {
      await api.post('/notifications/read-all', { user_id: user.id });
      toast.success('All marked as read');
      load();
    } catch (err) { toast.error(err.message); }
  };

  const deleteNotif = async (id) => {
    try { await api.delete(`/notifications/${id}`); load(); } catch (err) { toast.error(err.message); }
  };

  const typeIcons = {
    info: '📘', warning: '⚠️', success: '✅', entry: '🏫',
  };

  const typeColors = {
    info: 'badge-info', warning: 'badge-warning', success: 'badge-success', entry: 'badge-purple',
  };

  return (
    <div>
      <div className="search-bar">
        <div style={{ display: 'flex', gap: 0, border: '1px solid var(--border)', borderRadius: 8, overflow: 'hidden' }}>
          {['', 'info', 'warning', 'success', 'entry'].map(f => (
            <button key={f} className={`btn btn-sm ${filter === f ? 'btn-primary' : 'btn-outline'}`} style={{ borderRadius: 0, border: 'none', textTransform: f || 'all' }}
              onClick={() => setFilter(f)}>
              {f || 'All'} {f === 'entry' ? '🏫' : ''}
            </button>
          ))}
        </div>
        <button className="btn btn-success" onClick={markAllRead}><HiCheck /> Mark All Read</button>
      </div>

      <div className="card">
        <div className="card-header">
          <h3><HiBell style={{ verticalAlign: 'middle', marginRight: 8 }} /> Notifications ({notifications.length})</h3>
        </div>
        <div className="card-body" style={{ padding: 0 }}>
          {notifications.length === 0 ? (
            <div className="empty-state"><HiBell /><h4>No notifications</h4><p>You're all caught up!</p></div>
          ) : notifications.map(n => (
            <div key={n.id} style={{
              padding: '16px 24px',
              borderBottom: '1px solid var(--border)',
              display: 'flex',
              alignItems: 'flex-start',
              gap: 14,
              background: n.is_read ? 'white' : '#f0f7ff',
              transition: 'background 0.2s',
            }}>
              <span style={{ fontSize: 28, lineHeight: 1 }}>{typeIcons[n.type] || '🔔'}</span>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                  <h4 style={{ fontSize: 14, fontWeight: 700 }}>{n.title}</h4>
                  <span className={`badge ${typeColors[n.type] || 'badge-gray'}`}>{n.type}</span>
                </div>
                <p style={{ fontSize: 13, color: 'var(--text-light)', lineHeight: 1.5 }}>{n.message}</p>
                <div style={{ display: 'flex', gap: 8, marginTop: 8, alignItems: 'center' }}>
                  <span style={{ fontSize: 11, color: 'var(--text-light)' }}>{new Date(n.created_at).toLocaleString()}</span>
                  {!n.is_read && (
                    <button className="btn btn-outline btn-sm" onClick={() => markRead(n.id)}>Mark Read</button>
                  )}
                  <button className="btn btn-outline btn-sm" onClick={() => deleteNotif(n.id)} style={{ color: 'var(--danger)' }}>Delete</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
