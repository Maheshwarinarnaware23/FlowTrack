import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import type { Activity as ActivityType } from '../types';
import { 
  Plus, 
  ArrowRightLeft, 
  MessageSquare, 
  UserCheck, 
  Paperclip, 
  Flag,
  Calendar,
  AlertCircle
} from 'lucide-react';

export const ActivityTimeline: React.FC = () => {
  const { activities } = useApp();
  const [filterType, setFilterType] = useState<string>('all');

  const getIcon = (type: ActivityType['type']) => {
    switch (type) {
      case 'create': return <Plus size={14} color="#10b981" />;
      case 'move': return <ArrowRightLeft size={14} color="#8b5cf6" />;
      case 'comment': return <MessageSquare size={14} color="#3b82f6" />;
      case 'assign': return <UserCheck size={14} color="#f59e0b" />;
      case 'attachment': return <Paperclip size={14} color="#ec4899" />;
      default: return <Flag size={14} color="#06b6d4" />;
    }
  };

  const getBorderColor = (type: ActivityType['type']) => {
    switch (type) {
      case 'create': return '#10b981';
      case 'move': return '#8b5cf6';
      case 'comment': return '#3b82f6';
      case 'assign': return '#f59e0b';
      case 'attachment': return '#ec4899';
      default: return '#06b6d4';
    }
  };

  // Convert ISO string to human-readable date/time
  const formatTime = (isoString: string) => {
    const date = new Date(isoString);
    const today = new Date();
    
    const isToday = date.toDateString() === today.toDateString();
    
    const yesterday = new Date();
    yesterday.setDate(today.getDate() - 1);
    const isYesterday = date.toDateString() === yesterday.toDateString();

    const timeOptions: Intl.DateTimeFormatOptions = { hour: '2-digit', minute: '2-digit' };

    if (isToday) {
      return `Today at ${date.toLocaleTimeString([], timeOptions)}`;
    } else if (isYesterday) {
      return `Yesterday at ${date.toLocaleTimeString([], timeOptions)}`;
    } else {
      return `${date.toLocaleDateString()} at ${date.toLocaleTimeString([], timeOptions)}`;
    }
  };

  const filteredActivities = activities.filter(act => {
    if (filterType === 'all') return true;
    return act.type === filterType;
  });

  const filterButtons = [
    { id: 'all', label: 'All Activities' },
    { id: 'move', label: 'Status Shifts' },
    { id: 'comment', label: 'Discussions' },
    { id: 'assign', label: 'Assigns' },
    { id: 'attachment', label: 'Assets' }
  ];

  return (
    <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      {/* Filters */}
      <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
        {filterButtons.map(btn => (
          <button
            key={btn.id}
            className={`btn-secondary ${filterType === btn.id ? 'active' : ''}`}
            style={{ 
              borderRadius: '20px', 
              padding: '6px 16px', 
              fontSize: '0.8rem',
              background: filterType === btn.id ? 'rgba(99, 102, 241, 0.1)' : undefined,
              borderColor: filterType === btn.id ? 'rgba(99, 102, 241, 0.4)' : undefined,
              color: filterType === btn.id ? 'var(--text-primary)' : undefined,
            }}
            onClick={() => setFilterType(btn.id)}
          >
            {btn.label}
          </button>
        ))}
      </div>

      {/* Timeline Stream */}
      {filteredActivities.length === 0 ? (
        <div className="glass-panel" style={{ padding: '60px 24px', textAlign: 'center' }}>
          <AlertCircle size={32} color="var(--text-muted)" style={{ marginBottom: '12px' }} />
          <p className="no-activities-text">No workspace activities logged under this category filter.</p>
        </div>
      ) : (
        <div className="timeline-container">
          {filteredActivities.map((act) => (
            <div key={act.id} className="timeline-item scale-in">
              {/* Icon Marker */}
              <div 
                className="timeline-icon-wrapper" 
                style={{ borderColor: getBorderColor(act.type) }}
                title={act.type.toUpperCase()}
              >
                {getIcon(act.type)}
              </div>

              {/* Activity Card */}
              <div className="timeline-card glass-panel-hover">
                <div className="timeline-avatar-group">
                  <div className="comment-item-avatar" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-glass)' }}>
                    {act.memberAvatar}
                  </div>
                  <div className="timeline-details">
                    <span className="timeline-header-text">
                      <strong className="timeline-bold">{act.memberName}</strong>
                      {' '}{act.details}{' '}
                      <span className="timeline-bold" style={{ color: 'var(--text-primary)' }}>
                        "{act.taskTitle}"
                      </span>
                    </span>
                    <span className="timeline-meta">
                      <Calendar size={10} />
                      {formatTime(act.createdAt)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
