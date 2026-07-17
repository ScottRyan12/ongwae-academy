import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { HiHome, HiUsers, HiAcademicCap, HiCurrencyDollar, HiClipboardCheck, HiMail, HiBell, HiCog } from 'react-icons/hi';
import { MdSchool, MdDirectionsBus, MdLogin, MdScience } from 'react-icons/md';
import { useContext } from 'react';
import { AuthContext } from '../App';

const navItems = [
  { section: 'Main' },
  { path: '/', label: 'Dashboard', icon: HiHome },
  { section: 'Academics' },
  { path: '/students', label: 'Students', icon: HiUsers },
  { path: '/teachers', label: 'Teachers', icon: HiAcademicCap },
  { path: '/attendance', label: 'Attendance', icon: HiClipboardCheck },
  { path: '/exams', label: 'Exams & Results', icon: MdScience },
  { section: 'Finance' },
  { path: '/fees', label: 'Fees Management', icon: HiCurrencyDollar },
  { section: 'Transport' },
  { path: '/bus', label: 'Bus Management', icon: MdDirectionsBus },
  { section: 'Communication' },
  { path: '/messages', label: 'Messages', icon: HiMail },
  { path: '/notifications', label: 'Notifications', icon: HiBell },
  { section: 'Security' },
  { path: '/entry', label: 'Entry Notification', icon: MdLogin },
];

export default function Sidebar() {
  const { logout } = useContext(AuthContext);
  const location = useLocation();

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <div className="sidebar-logo">OA</div>
        <div className="sidebar-title">
          <h2>Ongwae Academy</h2>
          <p>Nyamache, Kisii</p>
        </div>
      </div>
      <nav className="sidebar-nav">
        {navItems.map((item, i) => {
          if (item.section) return <div key={i} className="nav-section">{item.section}</div>;
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) => `nav-link ${isActive || (item.path === '/' && location.pathname === '/') ? 'active' : ''}`}
            >
              <Icon />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>
      <div style={{ padding: '16px 20px', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
        <button onClick={logout} className="nav-link" style={{ width: '100%', border: 'none', background: 'none' }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
}
