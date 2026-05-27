import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import type { TaskStatus, Priority } from '../types';
import { TaskModal } from './TaskModal';
import { 
  Plus, 
  Search, 
  MessageSquare, 
  Paperclip, 
  Calendar,
  AlertCircle,
  X
} from 'lucide-react';

export const KanbanBoard: React.FC = () => {
  const { 
    tasks, 
    members, 
    sprints, 
    activeUser, 
    addTask, 
    updateTaskStatus 
  } = useApp();

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [assigneeFilter, setAssigneeFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [sprintFilter, setSprintFilter] = useState('active'); // default to active sprint

  // Task details and task creation states
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [draggingTaskId, setDraggingTaskId] = useState<string | null>(null);
  const [dragOverColumn, setDragOverColumn] = useState<string | null>(null);

  // New task form state
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newStatus, setNewStatus] = useState<TaskStatus>('todo');
  const [newPriority, setNewPriority] = useState<Priority>('medium');
  const [newAssignee, setNewAssignee] = useState('unassigned');
  const [newSprint, setNewSprint] = useState('none');
  const [newEstimate, setNewEstimate] = useState(3);
  const [newDueDate, setNewDueDate] = useState(() => {
    const today = new Date();
    today.setDate(today.getDate() + 7); // Default 1 week from now
    return today.toISOString().split('T')[0];
  });

  const isViewer = activeUser.role === 'viewer';

  // Columns layout
  const columns: { id: TaskStatus; label: string; color: string }[] = [
    { id: 'backlog', label: 'Backlog', color: '#64748b' },
    { id: 'todo', label: 'To Do', color: '#3b82f6' },
    { id: 'in_progress', label: 'In Progress', color: '#8b5cf6' },
    { id: 'review', label: 'In Review', color: '#f59e0b' },
    { id: 'done', label: 'Completed', color: '#10b981' }
  ];

  // Drag and Drop triggers
  const handleDragStart = (e: React.DragEvent, id: string) => {
    if (isViewer) {
      e.preventDefault();
      return;
    }
    setDraggingTaskId(id);
    e.dataTransfer.setData('text/plain', id);
    e.dataTransfer.effectAllowed = 'move';
    
    // Add small class to original card
    setTimeout(() => {
      const card = document.getElementById(`card-${id}`);
      if (card) card.classList.add('dragging');
    }, 0);
  };

  const handleDragEnd = () => {
    setDraggingTaskId(null);
    setDragOverColumn(null);
    const draggingCards = document.querySelectorAll('.task-card.dragging');
    draggingCards.forEach(card => card.classList.remove('dragging'));
  };

  const handleDragOver = (e: React.DragEvent, columnId: string) => {
    if (isViewer) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (dragOverColumn !== columnId) {
      setDragOverColumn(columnId);
    }
  };

  const handleDragLeave = () => {
    setDragOverColumn(null);
  };

  const handleDrop = (e: React.DragEvent, targetStatus: TaskStatus) => {
    if (isViewer) return;
    e.preventDefault();
    const id = e.dataTransfer.getData('text/plain') || draggingTaskId;
    
    if (id) {
      updateTaskStatus(id, targetStatus);
    }
    setDragOverColumn(null);
    setDraggingTaskId(null);
  };

  // Filter tasks
  const filteredTasks = tasks.filter(task => {
    // Search keyword
    const matchesSearch = 
      task.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
      task.description.toLowerCase().includes(searchQuery.toLowerCase());
    
    // Assignee
    const matchesAssignee = 
      assigneeFilter === 'all' || 
      (assigneeFilter === 'unassigned' && task.assigneeId === null) || 
      task.assigneeId === assigneeFilter;
      
    // Priority
    const matchesPriority = 
      priorityFilter === 'all' || 
      task.priority === priorityFilter;

    // Sprint
    let matchesSprint = true;
    if (sprintFilter === 'active') {
      const activeSprint = sprints.find(s => s.status === 'active');
      matchesSprint = activeSprint ? task.sprintId === activeSprint.id : true;
    } else if (sprintFilter !== 'all') {
      matchesSprint = sprintFilter === 'none' ? task.sprintId === null : task.sprintId === sprintFilter;
    }

    return matchesSearch && matchesAssignee && matchesPriority && matchesSprint;
  });

  // Task creation handler
  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (isViewer) return;

    addTask({
      title: newTitle,
      description: newDesc,
      status: newStatus,
      priority: newPriority,
      assigneeId: newAssignee === 'unassigned' ? null : newAssignee,
      sprintId: newSprint === 'none' ? null : newSprint,
      estimate: newEstimate,
      dueDate: newDueDate
    });

    // Reset Form
    setNewTitle('');
    setNewDesc('');
    setNewStatus('todo');
    setNewPriority('medium');
    setNewAssignee('unassigned');
    setNewSprint('none');
    setNewEstimate(3);
    setShowCreateModal(false);
  };

  // Helper to render date alert level
  const getDateTag = (dueDateStr: string, status: TaskStatus) => {
    if (status === 'done') {
      return { class: 'normal', text: dueDateStr };
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const dueDate = new Date(dueDateStr);
    dueDate.setHours(0, 0, 0, 0);

    const diffTime = dueDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 0) {
      return { class: 'overdue', text: `Overdue by ${Math.abs(diffDays)}d` };
    } else if (diffDays === 0) {
      return { class: 'due-soon', text: 'Due Today' };
    } else if (diffDays <= 2) {
      return { class: 'due-soon', text: `Due in ${diffDays}d` };
    }
    return { class: 'normal', text: dueDateStr };
  };

  return (
    <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      
      {/* Controls / Filter Bar */}
      <div className="kanban-controls">
        <div className="kanban-filters">
          <div style={{ position: 'relative' }}>
            <Search size={14} color="#64748b" style={{ position: 'absolute', left: '12px', top: '12px' }} />
            <input 
              type="text" 
              placeholder="Search keyword..." 
              className="filter-input"
              style={{ paddingLeft: '32px' }}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <select 
            className="filter-select"
            value={sprintFilter}
            onChange={(e) => setSprintFilter(e.target.value)}
          >
            <option value="active">Active Sprint</option>
            <option value="all">All Sprints</option>
            <option value="none">No Sprint</option>
            {sprints.map(s => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>

          <select 
            className="filter-select"
            value={assigneeFilter}
            onChange={(e) => setAssigneeFilter(e.target.value)}
          >
            <option value="all">All Assignees</option>
            <option value="unassigned">Unassigned</option>
            {members.map(m => (
              <option key={m.id} value={m.id}>{m.name}</option>
            ))}
          </select>

          <select 
            className="filter-select"
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
          >
            <option value="all">All Priorities</option>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
            <option value="urgent">Urgent</option>
          </select>
        </div>

        {!isViewer ? (
          <button className="create-task-btn" onClick={() => setShowCreateModal(true)}>
            <Plus size={16} />
            Create Task
          </button>
        ) : (
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            <AlertCircle size={14} />
            <span>Viewer Access</span>
          </div>
        )}
      </div>

      {/* Kanban Grid columns */}
      <div className="kanban-grid">
        {columns.map(col => {
          const colTasks = filteredTasks.filter(t => t.status === col.id);
          const isOver = dragOverColumn === col.id;

          return (
            <div 
              key={col.id} 
              className={`kanban-column ${isOver ? 'drag-over' : ''}`}
              onDragOver={(e) => handleDragOver(e, col.id)}
              onDragLeave={handleDragLeave}
              onDrop={(e) => handleDrop(e, col.id)}
            >
              <div className="column-header">
                <div className="column-title-group">
                  <div className="column-dot" style={{ backgroundColor: col.color }} />
                  <span className="column-title">{col.label}</span>
                </div>
                <span className="column-count">{colTasks.length}</span>
              </div>

              <div className="column-tasks-container">
                {colTasks.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '32px 10px', color: '#64748b', fontSize: '0.75rem', border: '1px dashed rgba(255,255,255,0.02)', borderRadius: '8px' }}>
                    No Tasks
                  </div>
                ) : (
                  colTasks.map(task => {
                    const assignee = members.find(m => m.id === task.assigneeId);
                    const dateTag = getDateTag(task.dueDate, task.status);

                    return (
                      <div 
                        key={task.id}
                        id={`card-${task.id}`}
                        className="glass-card task-card"
                        draggable={!isViewer}
                        onDragStart={(e) => handleDragStart(e, task.id)}
                        onDragEnd={handleDragEnd}
                        onClick={() => setSelectedTaskId(task.id)}
                      >
                        <span className={`task-priority-badge ${task.priority}`}>
                          {task.priority}
                        </span>
                        
                        <h4 className="task-card-title">{task.title}</h4>
                        <p className="task-card-description">{task.description}</p>
                        
                        <div className="task-card-meta">
                          <div className="task-card-left">
                            {task.comments.length > 0 && (
                              <span className="task-meta-item" title="Comments">
                                <MessageSquare size={12} />
                                {task.comments.length}
                              </span>
                            )}
                            {task.attachments.length > 0 && (
                              <span className="task-meta-item" title="Attachments">
                                <Paperclip size={12} />
                                {task.attachments.length}
                              </span>
                            )}
                            {task.estimate > 0 && (
                              <span className="estimate-badge" title="Estimate Points">
                                {task.estimate} SP
                              </span>
                            )}
                          </div>
                          
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <span className={`task-date-tag ${dateTag.class}`} title="Due Date">
                              <Calendar size={10} />
                              {dateTag.text}
                            </span>
                            {assignee && (
                              <div 
                                className="member-dot" 
                                style={{ backgroundColor: assignee.color }}
                                title={assignee.name}
                              >
                                {assignee.avatar}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Task Details Modal */}
      {selectedTaskId && (
        <TaskModal 
          taskId={selectedTaskId}
          onClose={() => setSelectedTaskId(null)}
        />
      )}

      {/* Create Task Modal Form */}
      {showCreateModal && !isViewer && (
        <div className="modal-overlay scale-in">
          <div className="modal-content glass-panel" style={{ maxWidth: '600px' }}>
            <div className="modal-title-section">
              <h2 className="modal-title">Create New Task</h2>
              <button className="modal-close-btn" onClick={() => setShowCreateModal(false)}>
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleCreateTask} className="create-task-form">
              <div className="form-group">
                <label className="form-label">Task Title</label>
                <input 
                  type="text" 
                  className="form-input" 
                  placeholder="e.g. Implement OAuth2 login flow"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea 
                  className="form-input" 
                  style={{ minHeight: '80px', resize: 'vertical' }}
                  placeholder="Summarize the core requirements, deliverables, and acceptance criteria..."
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  required
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Initial Status</label>
                  <select 
                    className="filter-select"
                    value={newStatus}
                    onChange={(e) => setNewStatus(e.target.value as TaskStatus)}
                  >
                    <option value="backlog">Backlog</option>
                    <option value="todo">To Do</option>
                    <option value="in_progress">In Progress</option>
                    <option value="review">In Review</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Priority</label>
                  <select 
                    className="filter-select"
                    value={newPriority}
                    onChange={(e) => setNewPriority(e.target.value as Priority)}
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="urgent">Urgent</option>
                  </select>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Assignee</label>
                  <select 
                    className="filter-select"
                    value={newAssignee}
                    onChange={(e) => setNewAssignee(e.target.value)}
                  >
                    <option value="unassigned">Unassigned</option>
                    {members.map(m => (
                      <option key={m.id} value={m.id}>{m.name}</option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Sprint</label>
                  <select 
                    className="filter-select"
                    value={newSprint}
                    onChange={(e) => setNewSprint(e.target.value)}
                  >
                    <option value="none">No Sprint</option>
                    {sprints.map(s => (
                      <option key={s.id} value={s.id}>{s.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Story Point Estimate</label>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <input 
                      type="range" 
                      min="1" 
                      max="13" 
                      step="1"
                      style={{ flex: 1, accentColor: 'var(--primary)' }}
                      value={newEstimate}
                      onChange={(e) => setNewEstimate(parseInt(e.target.value) || 1)}
                    />
                    <span style={{ fontSize: '0.85rem', fontWeight: 700, width: '40px', textAlign: 'right' }}>{newEstimate} SP</span>
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Due Date</label>
                  <input 
                    type="date" 
                    className="form-input" 
                    value={newDueDate}
                    onChange={(e) => setNewDueDate(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="form-actions">
                <button type="button" className="btn-secondary" onClick={() => setShowCreateModal(false)}>Cancel</button>
                <button type="submit" className="create-task-btn">Create Task</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
