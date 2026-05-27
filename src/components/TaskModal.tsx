import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import type { TaskStatus, Priority } from '../types';
import { 
  X, 
  MessageSquare, 
  Calendar, 
  User, 
  Clock, 
  Plus, 
  Trash2, 
  AlertCircle,
  FileText,
  Image as ImageIcon,
  FileCode,
  Milestone
} from 'lucide-react';

interface TaskModalProps {
  taskId: string;
  onClose: () => void;
}

export const TaskModal: React.FC<TaskModalProps> = ({ taskId, onClose }) => {
  const { 
    tasks, 
    members, 
    sprints, 
    activeUser, 
    updateTaskStatus, 
    updateTaskDetails, 
    deleteTask, 
    addComment, 
    assignTask,
    addAttachment, 
    removeAttachment 
  } = useApp();

  const task = tasks.find(t => t.id === taskId);
  const [commentText, setCommentText] = useState('');
  
  // File upload simulation states
  const [mockFileName, setMockFileName] = useState('');
  const [mockFileType, setMockFileType] = useState('image');
  const [showUploadForm, setShowUploadForm] = useState(false);

  if (!task) return null;

  const isViewer = activeUser.role === 'viewer';

  const handleStatusChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    updateTaskStatus(task.id, e.target.value as TaskStatus);
  };

  const handlePriorityChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    updateTaskDetails(task.id, { priority: e.target.value as Priority });
  };

  const handleAssigneeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    assignTask(task.id, val === 'unassigned' ? null : val);
  };

  const handleSprintChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    updateTaskDetails(task.id, { sprintId: val === 'none' ? null : val });
  };

  const handleEstimateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    updateTaskDetails(task.id, { estimate: parseInt(e.target.value) || 0 });
  };

  const handleCommentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim() || isViewer) return;
    addComment(task.id, commentText);
    setCommentText('');
  };

  const handleMockUploadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mockFileName.trim() || isViewer) return;

    let finalName = mockFileName;
    const extension = mockFileType === 'image' ? '.jpg' : mockFileType === 'pdf' ? '.pdf' : mockFileType === 'code' ? '.json' : '.docx';
    if (!finalName.endsWith(extension)) {
      finalName += extension;
    }

    const sizes = ['1.4 MB', '820 KB', '3.1 MB', '45 KB', '4.2 MB'];
    const randomSize = sizes[Math.floor(Math.random() * sizes.length)];

    addAttachment(task.id, {
      name: finalName,
      type: mockFileType,
      size: randomSize,
      url: '#'
    });

    setMockFileName('');
    setShowUploadForm(false);
  };

  const getFileIcon = (type: string) => {
    switch (type) {
      case 'image': return <ImageIcon size={18} color="#ec4899" />;
      case 'code': return <FileCode size={18} color="#06b6d4" />;
      default: return <FileText size={18} color="#3b82f6" />;
    }
  };

  const currentAssignee = members.find(m => m.id === task.assigneeId);
  const currentSprint = sprints.find(s => s.id === task.sprintId);

  return (
    <div className="modal-overlay scale-in">
      <div className="modal-content glass-panel" style={{ position: 'relative' }}>
        <div className="modal-title-section">
          <div className="modal-title-group">
            <span className="modal-breadcrumb">Task Workspace / Details</span>
            <h2 className="modal-title">{task.title}</h2>
          </div>
          <button className="modal-close-btn" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        {isViewer && (
          <div style={{
            background: 'rgba(245, 158, 11, 0.1)',
            border: '1px solid rgba(245, 158, 11, 0.2)',
            padding: '10px 16px',
            margin: '16px 24px 0',
            borderRadius: '8px',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            fontSize: '0.8rem',
            color: '#f59e0b'
          }}>
            <AlertCircle size={16} />
            <span><strong>Viewer Mode:</strong> You can browse comments and details, but editing, deleting, uploading files, or changing status parameters is disabled.</span>
          </div>
        )}

        <div className="task-detail-container">
          {/* Main Panel */}
          <div className="task-detail-main">
            {/* Description */}
            <div>
              <h3 className="task-section-title">Description</h3>
              <p className="detail-desc-text">{task.description}</p>
            </div>

            {/* Attachments */}
            <div style={{ marginTop: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <h3 className="task-section-title" style={{ margin: 0 }}>Attachments ({task.attachments.length})</h3>
                {!isViewer && (
                  <button 
                    className="btn-secondary" 
                    style={{ padding: '4px 10px', fontSize: '0.75rem', borderRadius: '15px', display: 'flex', alignItems: 'center', gap: '4px' }}
                    onClick={() => setShowUploadForm(!showUploadForm)}
                  >
                    <Plus size={12} />
                    Attach File
                  </button>
                )}
              </div>

              {showUploadForm && !isViewer && (
                <form onSubmit={handleMockUploadSubmit} className="glass-panel" style={{ padding: '12px', marginBottom: '12px', borderRadius: '8px', borderStyle: 'dashed' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <input 
                        type="text" 
                        placeholder="Filename (e.g. login-error)"
                        className="form-input" 
                        style={{ flex: 1, padding: '6px 12px', fontSize: '0.8rem' }}
                        value={mockFileName}
                        onChange={(e) => setMockFileName(e.target.value)}
                        required
                      />
                      <select 
                        className="filter-select"
                        style={{ padding: '6px 12px', fontSize: '0.8rem' }}
                        value={mockFileType}
                        onChange={(e) => setMockFileType(e.target.value)}
                      >
                        <option value="image">Image (.jpg)</option>
                        <option value="pdf">PDF (.pdf)</option>
                        <option value="code">Code (.json)</option>
                        <option value="document">Doc (.docx)</option>
                      </select>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                      <button type="button" className="btn-secondary" style={{ padding: '4px 10px', fontSize: '0.75rem' }} onClick={() => setShowUploadForm(false)}>Cancel</button>
                      <button type="submit" className="create-task-btn" style={{ padding: '4px 12px', fontSize: '0.75rem', borderRadius: '6px' }}>Upload File</button>
                    </div>
                  </div>
                </form>
              )}

              {task.attachments.length === 0 ? (
                <p className="detail-desc-text" style={{ fontSize: '0.8rem', color: '#64748b', fontStyle: 'italic' }}>No files attached yet.</p>
              ) : (
                <div className="attachments-grid">
                  {task.attachments.map((file) => (
                    <div key={file.id} className="attachment-card">
                      <div className="attachment-thumb">
                        {getFileIcon(file.type)}
                      </div>
                      <div className="attachment-info">
                        <span className="attachment-name" title={file.name}>{file.name}</span>
                        <span className="attachment-size">{file.size}</span>
                      </div>
                      <div className="attachment-actions">
                        <span className="attachment-action-btn" title={`Uploaded by ${file.uploadedBy}`}>Info</span>
                        {!isViewer && (
                          <button 
                            className="attachment-action-btn delete"
                            onClick={() => removeAttachment(task.id, file.id)}
                            title="Delete file"
                          >
                            <Trash2 size={12} />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Comments Thread */}
            <div className="comments-section" style={{ marginTop: '16px' }}>
              <h3 className="task-section-title">Comments Thread ({task.comments.length})</h3>
              
              {!isViewer && (
                <form onSubmit={handleCommentSubmit} className="comment-input-box">
                  <textarea 
                    className="comment-textarea"
                    placeholder="Ask a question or write feedback..."
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                  />
                  <div className="comment-input-actions">
                    <button 
                      type="submit" 
                      className="submit-comment-btn"
                      disabled={!commentText.trim()}
                    >
                      <MessageSquare size={12} style={{ marginRight: '6px', display: 'inline' }} />
                      Send Comment
                    </button>
                  </div>
                </form>
              )}

              <ul className="comment-list">
                {task.comments.length === 0 ? (
                  <p className="detail-desc-text" style={{ fontSize: '0.8rem', color: '#64748b', fontStyle: 'italic' }}>No discussion yet. Leave a note!</p>
                ) : (
                  task.comments.map((comment) => (
                    <li key={comment.id} className="comment-item scale-in">
                      <div 
                        className="comment-item-avatar"
                        style={{ backgroundColor: members.find(m => m.id === comment.memberId)?.color || '#6366f1' }}
                      >
                        {comment.memberAvatar}
                      </div>
                      <div className="comment-bubble">
                        <div className="comment-header">
                          <span className="comment-author-name">{comment.memberName}</span>
                          <span className="comment-time">
                            {new Date(comment.createdAt).toLocaleDateString()} {new Date(comment.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                        <p className="comment-content">{comment.content}</p>
                      </div>
                    </li>
                  ))
                )}
              </ul>
            </div>
          </div>

          {/* Sidebar Editor Panel */}
          <div className="task-detail-sidebar">
            {/* Status */}
            <div className="sidebar-field">
              <span className="sidebar-field-label">
                <Clock size={12} style={{ marginRight: '4px', verticalAlign: 'middle' }} />
                Status
              </span>
              <select 
                className="filter-select"
                style={{ width: '100%' }}
                value={task.status}
                onChange={handleStatusChange}
                disabled={isViewer}
              >
                <option value="backlog">Backlog</option>
                <option value="todo">Todo</option>
                <option value="in_progress">In Progress</option>
                <option value="review">Review</option>
                <option value="done">Done</option>
              </select>
            </div>

            {/* Priority */}
            <div className="sidebar-field">
              <span className="sidebar-field-label">
                <AlertCircle size={12} style={{ marginRight: '4px', verticalAlign: 'middle' }} />
                Priority
              </span>
              <select 
                className="filter-select"
                style={{ width: '100%' }}
                value={task.priority}
                onChange={handlePriorityChange}
                disabled={isViewer}
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
            </div>

            {/* Assignee */}
            <div className="sidebar-field">
              <span className="sidebar-field-label">
                <User size={12} style={{ marginRight: '4px', verticalAlign: 'middle' }} />
                Assignee
              </span>
              <select 
                className="filter-select"
                style={{ width: '100%' }}
                value={task.assigneeId || 'unassigned'}
                onChange={handleAssigneeChange}
                disabled={isViewer}
              >
                <option value="unassigned">Unassigned</option>
                {members.map(m => (
                  <option key={m.id} value={m.id}>{m.name}</option>
                ))}
              </select>
              {currentAssignee && (
                <div className="avatar-selector scale-in" style={{ marginTop: '4px' }}>
                  <div className="member-dot" style={{ backgroundColor: currentAssignee.color }}>
                    {currentAssignee.avatar}
                  </div>
                  <span style={{ fontSize: '0.75rem', fontWeight: 600 }}>{currentAssignee.name}</span>
                </div>
              )}
            </div>

            {/* Sprint Allocation */}
            <div className="sidebar-field">
              <span className="sidebar-field-label">
                <Milestone size={12} style={{ marginRight: '4px', verticalAlign: 'middle' }} />
                Sprint
              </span>
              <select 
                className="filter-select"
                style={{ width: '100%' }}
                value={task.sprintId || 'none'}
                onChange={handleSprintChange}
                disabled={isViewer}
              >
                <option value="none">No Sprint</option>
                {sprints.map(s => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
              {currentSprint && (
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 500, marginTop: '2px' }}>
                  Status: <strong style={{ color: currentSprint.status === 'active' ? 'var(--success)' : 'var(--text-muted)' }}>{currentSprint.status.toUpperCase()}</strong>
                </span>
              )}
            </div>

            {/* Estimate Story Points */}
            <div className="sidebar-field">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="sidebar-field-label">
                  <Clock size={12} style={{ marginRight: '4px', verticalAlign: 'middle' }} />
                  Estimate
                </span>
                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--primary)' }}>{task.estimate} Story Points</span>
              </div>
              <input 
                type="range" 
                min="0" 
                max="21" 
                step="1"
                value={task.estimate} 
                onChange={handleEstimateChange}
                disabled={isViewer}
                style={{
                  width: '100%',
                  background: 'var(--bg-tertiary)',
                  accentColor: 'var(--primary)',
                  cursor: isViewer ? 'not-allowed' : 'pointer',
                  height: '6px',
                  borderRadius: '3px',
                  marginTop: '8px'
                }}
              />
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.65rem', color: '#64748b', marginTop: '4px' }}>
                <span>0 SP</span>
                <span>5 SP</span>
                <span>13 SP</span>
                <span>21 SP</span>
              </div>
            </div>

            {/* Due Date */}
            <div className="sidebar-field">
              <span className="sidebar-field-label">
                <Calendar size={12} style={{ marginRight: '4px', verticalAlign: 'middle' }} />
                Due Date
              </span>
              <input 
                type="date" 
                className="form-input" 
                style={{ padding: '6px 12px', fontSize: '0.8rem' }}
                value={task.dueDate}
                onChange={(e) => updateTaskDetails(task.id, { dueDate: e.target.value })}
                disabled={isViewer}
              />
            </div>

            {/* Delete button (Admin or Manager only) */}
            {!isViewer && (activeUser.role === 'admin' || activeUser.role === 'manager') && (
              <button 
                className="reset-demo-btn"
                style={{ width: '100%', marginTop: 'auto', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', padding: '10px' }}
                onClick={() => {
                  if (confirm("Are you sure you want to delete this task?")) {
                    deleteTask(task.id);
                    onClose();
                  }
                }}
              >
                <Trash2 size={14} />
                Delete Task
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
