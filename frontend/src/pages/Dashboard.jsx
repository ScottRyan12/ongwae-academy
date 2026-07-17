import React, { useState, useEffect } from 'react';
import { api } from '../api';
import { HiUsers, HiAcademicCap, HiCurrencyDollar, HiClipboardCheck, HiBell } from 'react-icons/hi';
import { MdDirectionsBus } from 'react-icons/md';

export default function Dashboard() {
  const [data, setData] = useState(null);

  useEffect(() => {
    api.get('/dashboard').then(setData).catch(console.error);
  }, []);

  if (!data) return <div style={{ textAlign: 'center', padding: 40, color: '#64748b' }}>Loading dashboard...</div>;

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <h2 style={{ fontSize: 18, fontWeight: 700 }}>Welcome to Ongwaeh Academy</h2>
        <p style={{ color: 'var(--text-light)', fontSize: 14 }}>Here's an overview of your school today</p>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon blue"><HiUsers /></div>
          <div className="stat-info"><h4>{data.totalStudents}</h4><p>Active Students</p></div>
        </div>
        <div className="stat-card">
          <div className="stat-icon green"><HiAcademicCap /></div>
          <div className="stat-info"><h4>{data.totalTeachers}</h4><p>Active Teachers</p></div>
        </div>
        <div className="stat-card">
          <div className="stat-icon yellow"><HiCurrencyDollar /></div>
          <div className="stat-info"><h4>KES {(data.totalFeesCollected / 1000).toFixed(0)}K</h4><p>Fees Collected</p></div>
        </div>
        <div className="stat-card">
          <div className="stat-icon red"><HiCurrencyDollar /></div>
          <div className="stat-info"><h4>KES {(data.totalFeesPending / 1000).toFixed(0)}K</h4><p>Fees Pending</p></div>
        </div>
        <div className="stat-card">
          <div className="stat-icon purple"><HiClipboardCheck /></div>
          <div className="stat-info"><h4>{data.presentToday || 0}</h4><p>Present Today</p></div>
        </div>
        <div className="stat-card">
          <div className="stat-icon teal"><MdDirectionsBus /></div>
          <div className="stat-info"><h4>{data.busStudents}</h4><p>Bus Students</p></div>
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-header"><h3>Students by Class</h3></div>
          <div className="card-body">
            {data.classStats.length === 0 ? (
              <div className="empty-state"><p>No data</p></div>
            ) : (
              <table>
                <thead><tr><th>Class</th><th>Students</th></tr></thead>
                <tbody>
                  {data.classStats.map(c => (
                    <tr key={c.class_name}><td>{c.class_name}</td><td><span className="badge badge-info">{c.count}</span></td></tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        <div className="card">
          <div className="card-header"><h3>Today's Attendance</h3></div>
          <div className="card-body">
            {data.attendanceByStatus.length === 0 ? (
              <div className="empty-state"><p>No attendance recorded today</p></div>
            ) : (
              <table>
                <thead><tr><th>Status</th><th>Count</th></tr></thead>
                <tbody>
                  {data.attendanceByStatus.map(a => (
                    <tr key={a.status}>
                      <td>
                        <span className={`badge ${a.status === 'present' ? 'badge-success' : a.status === 'absent' ? 'badge-danger' : a.status === 'late' ? 'badge-warning' : 'badge-gray'}`}>
                          {a.status}
                        </span>
                      </td>
                      <td><strong>{a.count}</strong></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>

      <div className="grid-2" style={{ marginTop: 24 }}>
        <div className="card">
          <div className="card-header"><h3>Recent Entries</h3></div>
          <div className="card-body">
            {data.recentEntries.length === 0 ? (
              <div className="empty-state"><p>No entries today</p></div>
            ) : (
              <table>
                <thead><tr><th>Student</th><th>Type</th><th>Time</th></tr></thead>
                <tbody>
                  {data.recentEntries.map(e => (
                    <tr key={e.id}>
                      <td>{e.first_name} {e.last_name}</td>
                      <td><span className={`badge ${e.entry_type === 'entry' ? 'badge-success' : 'badge-danger'}`}>{e.entry_type}</span></td>
                      <td>{e.time}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        <div className="card">
          <div className="card-header"><h3>Recent Notifications</h3></div>
          <div className="card-body">
            {data.recentNotifications.length === 0 ? (
              <div className="empty-state"><p>No notifications</p></div>
            ) : (
              data.recentNotifications.map(n => (
                <div key={n.id} style={{ padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
                  <h4 style={{ fontSize: 13, fontWeight: 600 }}>{n.title}</h4>
                  <p style={{ fontSize: 12, color: 'var(--text-light)' }}>{n.message}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
