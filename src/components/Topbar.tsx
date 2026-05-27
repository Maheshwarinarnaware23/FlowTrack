import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { Bell, RefreshCw, ShieldCheck, CheckCircle } from 'lucide-react';

interface TopbarProps {
  title: string;
}

export const Topbar: React.FC<TopbarProps> = ({ title }) => {
  const { 
    members, 
    notifications, 
    activeUser, 
    changeActiveUser, 
    markNotificationRead, 
    clearAllNotifications, 
    resetDemoData 
  } = useApp();

  const [showNotifications, setShowNotifications] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter(n => !n.read).length;

  // Close notifications if clicked outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowNotifications(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const getRoleIconColor = (role: string) => {
    switch (role) {
      case 'admin': return '#ec4899';
      case 'manager': return '#3b82f6';
      case 'developer': return '#10b981';
      default: return '#f59e0b';
    }
  };

  return (
    <header className="topbar">
      <div className="page-title-section">
        <h1 className="page-title">{title}</h1>
      </div>

      <div className="topbar-actions">
        {/* Reset Demo Data Button */}
        <button 
          className="reset-demo-btn" 
          onClick={resetDemoData}
          title="Reset application back to seed mock state"
        >
          <RefreshCw size={12} style={{ marginRight: '6px', display: 'inline' }} />
          Reset Demo
        </button>

        {/* User Switcher Dropdown */}
        <div className="role-switcher-container">
          <ShieldCheck size={16} color={getRoleIconColor(activeUser.role)} />
          <span className="role-switcher-label">Act as:</span>
          <select 
            className="role-select"
            value={activeUser.id}
            onChange={(e) => changeActiveUser(e.target.value)}
          >
            {members.map(member => (
              <option key={member.id} value={member.id}>
                {member.name} ({member.role.toUpperCase()})
              </option>
            ))}
          </select>
        </div>

        {/* Notifications Center */}
        <div className="notification-container" ref={dropdownRef}>
          <button 
            className="notification-bell-btn"
            onClick={() => setShowNotifications(!showNotifications)}
            title="Notification alerts"
          >
            <Bell size={18} />
            {unreadCount > 0 && (
              <span className="notification-badge scale-in">{unreadCount}</span>
            )}
          </button>

          {showNotifications && (
            <div className="notifications-dropdown glass-panel fade-in">
              <div className="notif-header">
                <span className="notif-title">Notifications</span>
                {notifications.length > 0 && (
                  <button className="notif-clear-btn" onClick={clearAllNotifications}>
                    Clear all
                  </button>
                )}
              </div>
              <ul className="notif-list">
                {notifications.length === 0 ? (
                  <div className="notif-empty">No new alerts.</div>
                ) : (
                  notifications.map((notif) => (
                    <li 
                      key={notif.id} 
                      className={`notif-item ${!notif.read ? 'unread' : ''}`}
                      onClick={() => markNotificationRead(notif.id)}
                      style={{ cursor: 'pointer' }}
                    >
                      <div className={`notif-indicator ${notif.type}`} />
                      <div className="notif-text-content">
                        <span className="notif-message">{notif.text}</span>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', marginTop: '4px' }}>
                          <span className="notif-time">
                            {new Date(notif.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                          {!notif.read && (
                            <span title="Mark as read" style={{ display: 'flex', alignItems: 'center' }}>
                              <CheckCircle size={10} color="#6366f1" />
                            </span>
                          )}
                        </div>
                      </div>
                    </li>
                  ))
                )}
              </ul>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
