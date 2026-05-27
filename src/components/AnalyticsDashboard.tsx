import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { 
  CheckSquare, 
  Clock, 
  BarChart2, 
  Sparkles
} from 'lucide-react';

export const AnalyticsDashboard: React.FC = () => {
  const { tasks, members } = useApp();

  const [hoveredStatusIndex, setHoveredStatusIndex] = useState<number | null>(null);
  const [hoveredMemberId, setHoveredMemberId] = useState<string | null>(null);

  // Core Metrics
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(t => t.status === 'done').length;
  const inProgressTasks = tasks.filter(t => t.status === 'in_progress').length;
  const reviewTasks = tasks.filter(t => t.status === 'review').length;
  const todoTasks = tasks.filter(t => t.status === 'todo').length;
  const backlogTasks = tasks.filter(t => t.status === 'backlog').length;

  const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
  
  const totalStoryPoints = tasks.reduce((sum, t) => sum + t.estimate, 0);
  const completedStoryPoints = tasks.filter(t => t.status === 'done').reduce((sum, t) => sum + t.estimate, 0);
  
  // Calculate average estimate
  const avgEstimate = totalTasks > 0 ? (totalStoryPoints / totalTasks).toFixed(1) : '0';

  // 1. Status Donut Chart Calculations
  const statusData = [
    { label: 'Completed', count: completedTasks, color: '#10b981' },
    { label: 'In Review', count: reviewTasks, color: '#f59e0b' },
    { label: 'In Progress', count: inProgressTasks, color: '#8b5cf6' },
    { label: 'To Do', count: todoTasks, color: '#3b82f6' },
    { label: 'Backlog', count: backlogTasks, color: '#64748b' }
  ].filter(item => item.count > 0); // Only render items with counts

  const totalStatusCount = statusData.reduce((sum, item) => sum + item.count, 0);
  
  // Circular calculations for Donut
  const radius = 70;
  const circumference = 2 * Math.PI * radius; // ~439.8
  
  let accumulatedPercent = 0;

  const donutSlices = statusData.map((item, index) => {
    const percent = totalStatusCount > 0 ? item.count / totalStatusCount : 0;
    const strokeDasharray = `${(percent * circumference).toFixed(1)} ${circumference.toFixed(1)}`;
    const strokeDashoffset = -((accumulatedPercent * circumference) / 100).toFixed(1);
    
    // Increment accumulated percentage
    accumulatedPercent += percent * 100;
    
    return {
      ...item,
      strokeDasharray,
      strokeDashoffset,
      percent: Math.round(percent * 100),
      index
    };
  });

  // 2. Workload per Developer (Story Points)
  const workloadData = members.map(m => {
    const memberTasks = tasks.filter(t => t.assigneeId === m.id);
    const storyPoints = memberTasks.reduce((sum, t) => sum + t.estimate, 0);
    const taskCount = memberTasks.length;
    return {
      id: m.id,
      name: m.name,
      avatar: m.avatar,
      color: m.color,
      storyPoints,
      taskCount
    };
  });

  const maxStoryPoints = Math.max(...workloadData.map(w => w.storyPoints), 1);

  return (
    <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      {/* Metrics Row */}
      <div className="dashboard-grid">
        <div className="glass-panel metric-card">
          <div className="metric-info">
            <span className="metric-title">Velocity Completed</span>
            <span className="metric-value">{completedStoryPoints} / {totalStoryPoints} SP</span>
            <span className="metric-sub">{totalStoryPoints - completedStoryPoints} SP remaining in project</span>
          </div>
          <div className="metric-icon-box" style={{ color: 'var(--primary)', borderColor: 'rgba(99,102,241,0.2)' }}>
            <Sparkles size={20} />
          </div>
        </div>

        <div className="glass-panel metric-card">
          <div className="metric-info">
            <span className="metric-title">Task Completion</span>
            <span className="metric-value">{completionRate}%</span>
            <span className="metric-sub">{completedTasks} of {totalTasks} tasks finished</span>
          </div>
          <div className="metric-icon-box" style={{ color: 'var(--success)', borderColor: 'rgba(16,185,129,0.2)', backgroundColor: 'rgba(16,185,129,0.08)' }}>
            <CheckSquare size={20} />
          </div>
        </div>

        <div className="glass-panel metric-card">
          <div className="metric-info">
            <span className="metric-title">Active In-Flight Work</span>
            <span className="metric-value">{inProgressTasks + reviewTasks} Tasks</span>
            <span className="metric-sub">{inProgressTasks} developing, {reviewTasks} in review</span>
          </div>
          <div className="metric-icon-box" style={{ color: 'var(--warning)', borderColor: 'rgba(245,158,11,0.2)', backgroundColor: 'rgba(245,158,11,0.08)' }}>
            <Clock size={20} />
          </div>
        </div>

        <div className="glass-panel metric-card">
          <div className="metric-info">
            <span className="metric-title">Average Task Weight</span>
            <span className="metric-value">{avgEstimate} SP</span>
            <span className="metric-sub">Average complexity per task card</span>
          </div>
          <div className="metric-icon-box" style={{ color: 'var(--accent-cyan)', borderColor: 'rgba(6,182,212,0.2)', backgroundColor: 'rgba(6,182,212,0.08)' }}>
            <BarChart2 size={20} />
          </div>
        </div>
      </div>

      {/* Charts Panel */}
      <div className="charts-grid">
        {/* Status Distribution Donut Chart */}
        <div className="glass-panel chart-card">
          <div className="chart-header">
            <h3 className="chart-title">Status Allocation</h3>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Interactive Segment Hover</span>
          </div>
          
          <div className="chart-container">
            {totalStatusCount === 0 ? (
              <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>No tasks found to graph.</div>
            ) : (
              <>
                <svg width="200" height="200" className="donut-svg">
                  {donutSlices.map((slice) => (
                    <circle
                      key={slice.label}
                      className="donut-segment"
                      cx="100"
                      cy="100"
                      r={radius}
                      stroke={slice.color}
                      strokeDasharray={slice.strokeDasharray}
                      strokeDashoffset={slice.strokeDashoffset}
                      onMouseEnter={() => setHoveredStatusIndex(slice.index)}
                      onMouseLeave={() => setHoveredStatusIndex(null)}
                      style={{
                        opacity: hoveredStatusIndex === null || hoveredStatusIndex === slice.index ? 1 : 0.5,
                        transformOrigin: 'center'
                      }}
                    />
                  ))}
                </svg>

                {/* Center Content */}
                <div className="donut-center-text">
                  {hoveredStatusIndex !== null ? (
                    <>
                      <span className="donut-center-num" style={{ color: statusData[hoveredStatusIndex].color }}>
                        {statusData[hoveredStatusIndex].count}
                      </span>
                      <span className="donut-center-label">
                        {donutSlices[hoveredStatusIndex].percent}% {statusData[hoveredStatusIndex].label}
                      </span>
                    </>
                  ) : (
                    <>
                      <span className="donut-center-num">{totalTasks}</span>
                      <span className="donut-center-label">Total Tasks</span>
                    </>
                  )}
                </div>
              </>
            )}
          </div>

          <ul className="chart-legend">
            {statusData.map((item, index) => (
              <li 
                key={item.label} 
                className="legend-item"
                onMouseEnter={() => setHoveredStatusIndex(index)}
                onMouseLeave={() => setHoveredStatusIndex(null)}
                style={{
                  cursor: 'pointer',
                  fontWeight: hoveredStatusIndex === index ? '700' : 'normal'
                }}
              >
                <div className="legend-color" style={{ backgroundColor: item.color }} />
                <span>{item.label} ({item.count})</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Member Workload Bar Chart */}
        <div className="glass-panel chart-card">
          <div className="chart-header">
            <h3 className="chart-title">Team Workload Velocity</h3>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Allocated Story Points</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'flex-end', height: '220px', paddingBottom: '16px', position: 'relative' }}>
            {/* Custom Interactive SVG/HTML Bars */}
            <div style={{ width: '100%', display: 'flex', justifyContent: 'space-around', alignItems: 'flex-end' }}>
              {workloadData.map(w => {
                const heightPercent = `${Math.max((w.storyPoints / maxStoryPoints) * 100, 5)}%`;
                const isHovered = hoveredMemberId === w.id;

                return (
                  <div 
                    key={w.id} 
                    className="bar-column"
                    onMouseEnter={() => setHoveredMemberId(w.id)}
                    onMouseLeave={() => setHoveredMemberId(null)}
                    style={{
                      opacity: hoveredMemberId === null || isHovered ? 1 : 0.6,
                      cursor: 'pointer'
                    }}
                  >
                    <div 
                      className="bar-fill"
                      data-value={`${w.storyPoints} SP`}
                      style={{ 
                        height: heightPercent,
                        background: isHovered 
                          ? `linear-gradient(to top, ${w.color}, #ffffff)`
                          : `linear-gradient(to top, ${w.color}, rgba(255,255,255,0.1))`
                      }}
                    />
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginTop: '6px' }}>
                      <span style={{ fontSize: '0.9rem' }}>{w.avatar}</span>
                      <span className="bar-label" title={w.name}>{w.name.split(' ')[0]}</span>
                    </div>
                    {isHovered && (
                      <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', fontWeight: 600, display: 'block' }}>
                        {w.taskCount} tasks
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="glass-panel" style={{ padding: '12px', marginTop: '14px', borderRadius: '8px', fontSize: '0.75rem', background: 'rgba(255,255,255,0.01)' }}>
            <span style={{ color: 'var(--text-secondary)' }}>💡 <strong>Agile Tip:</strong> Balanced story point distribution prevents burnout. Sprints should average under 10-12 SP per developer.</span>
          </div>
        </div>
      </div>
    </div>
  );
};
