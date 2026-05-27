import React from 'react';
import { useApp } from '../context/AppContext';
import { 
  KanbanSquare, 
  BarChart3, 
  Milestone, 
  Activity, 
  ChevronLeft, 
  ChevronRight,
  TrendingUp
} from 'lucide-react';

interface SidebarProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  collapsed: boolean;
  setCollapsed: (collapsed: boolean) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ 
  currentTab, 
  setCurrentTab, 
  collapsed, 
  setCollapsed 
}) => {
  const { activeUser } = useApp();

  const menuItems = [
    { id: 'kanban', label: 'Kanban Board', icon: KanbanSquare },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'sprints', label: 'Sprint Reports', icon: Milestone },
    { id: 'timeline', label: 'Activity Timeline', icon: Activity },
  ];

  return (
    <aside className={`sidebar glass-panel ${collapsed ? 'collapsed' : ''}`}>
      <div className="sidebar-header">
        {!collapsed && (
          <a href="#" className="logo-container scale-in">
            <div className="logo-icon">
              <TrendingUp size={18} color="#fff" />
            </div>
            <span className="logo-text">FlowTrack</span>
          </a>
        )}
        {collapsed && (
          <div className="logo-icon scale-in" style={{ margin: '0 auto' }}>
            <TrendingUp size={18} color="#fff" />
          </div>
        )}
        <button 
          className="sidebar-toggle-btn"
          onClick={() => setCollapsed(!collapsed)}
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
        </button>
      </div>

      <ul className="sidebar-menu">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentTab === item.id;
          return (
            <li key={item.id}>
              <button
                className={`menu-item-btn ${isActive ? 'active' : ''}`}
                onClick={() => setCurrentTab(item.id)}
                title={collapsed ? item.label : undefined}
              >
                <Icon size={20} className="menu-icon" />
                {!collapsed && <span className="menu-item-text">{item.label}</span>}
              </button>
            </li>
          );
        })}
      </ul>

      <div className="sidebar-footer">
        <div className="user-profile-badge" title={`${activeUser.name} (${activeUser.role})`}>
          <div 
            className="user-avatar" 
            style={{ backgroundColor: activeUser.color }}
          >
            {activeUser.avatar}
          </div>
          {!collapsed && (
            <div className="user-info scale-in">
              <span className="user-name">{activeUser.name}</span>
              <span className="user-role-tag">{activeUser.role}</span>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
};
