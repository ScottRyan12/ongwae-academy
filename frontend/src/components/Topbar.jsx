import React, { useState, useEffect, useContext } from 'react';
import { useLocation } from 'react-router-dom';
import { HiBell, HiMail } from 'react-icons/hi';
import { AuthContext } from '../App';
import { api } from '../api';

const pageTitles = {
  '/': 'Dashboard',
  '/students': 'Students',
  '/teachers': 'Teachers',
  '/fees': 'Fees Management',
  '/exams': 'Exams & Results',
  '/attendance': 'Attendance',
  '/messages': 'Messages',
  '/notifications': 'Notifications',
  '/bus': 'Bus Management',
  '/entry': 'Entry Notification',
};

export default function Topbar() {
  const { user } = useContext(AuthContext);
  const location = useLocation();
  const [notifCount, setNotifCount] = useState(0);
  const [msgCount, setMsgCount] = useState(0);
  const [showNotifs, setShowNotifs] = useState(false);
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    api.get(`/notifications/unread/${user.id}`).then(d => setNotifCount(d.count)).catch(() => {});
    api.get(`/messages/unread/${user.id}`).then(d => setMsgCount(d.count)).catch(() => {});
  }, [user.id, location.pathname]);

  const loadNotifs = async () => {
    setShowNotifs(!showNotifs);
    if (!showNotifs) {
      try {
        const data = await api.get(`/notifications/?user_id=${user.id}`);
        setNotifications(data.slice(0, 8));
      } catch {}
    }
  };

  const title = pageTitles[location.pathname] || 'Ongwae Academy';
  const initials = user.full_name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();

  return (
    <header className="topbar">
      <div className="topbar-left">
        <h1>{title}</h1>
      </div>
      <div className="topbar-right">
        <button className="topbar-btn" style={{ position: 'relative' }} onClick={loadNotifs}>
          <HiBell />
          {notifCount > 0 && <span className="topbar-badge">{notifCount}</span>}
          {showNotifs && (
            <div className="notifications-dropdown">
              <div style={{ padding: '14px 18px', borderBottom: '1px solid var(--border)', fontWeight: 700, fontSize: 14 }}>
                Notifications
              </div>
              {notifications.length === 0 ? (
                <div style={{ padding: 20, textAlign: 'center', color: 'var(--text-light)', fontSize: 13 }}>No notifications</div>
              ) : notifications.map(n => (
                <div key={n.id} className={`notification-item ${n.is_read ? '' : 'unread'}`}>
                  <h4>{n.title}</h4>
                  <p>{n.message}</p>
                  <div className="time">{new Date(n.created_at).toLocaleString()}</div>
                </div>
              ))}
            </div>
          )}
        </button>
        <div style={{ position: 'relative' }}>
          <span style={{ fontSize: 13, color: 'var(--text-light)' }}>{user.full_name}</span>
          <div className="user-avatar" style={{ marginLeft: 8, display: 'inline-flex', verticalAlign: 'middle' }}>{initials}</div>
        </div>
      </div>
    </header>
  );
}
