import React, { createContext, useContext, useState, useEffect } from 'react';
import type { Task, Member, Comment, Attachment, Activity, Sprint, Notification, TaskStatus } from '../types';

interface AppContextType {
  tasks: Task[];
  members: Member[];
  sprints: Sprint[];
  activities: Activity[];
  notifications: Notification[];
  activeUser: Member;
  activeSprint: Sprint | null;
  changeActiveUser: (memberId: string) => void;
  addTask: (task: Omit<Task, 'id' | 'createdAt' | 'comments' | 'attachments'>) => void;
  updateTaskStatus: (taskId: string, status: TaskStatus) => void;
  updateTaskDetails: (taskId: string, updates: Partial<Task>) => void;
  deleteTask: (taskId: string) => void;
  addComment: (taskId: string, content: string) => void;
  assignTask: (taskId: string, assigneeId: string | null) => void;
  createSprint: (sprint: Omit<Sprint, 'id'>) => void;
  addAttachment: (taskId: string, file: Omit<Attachment, 'id' | 'uploadedAt' | 'uploadedBy'>) => void;
  removeAttachment: (taskId: string, attachmentId: string) => void;
  markNotificationRead: (notifId: string) => void;
  clearAllNotifications: () => void;
  resetDemoData: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

// Initial Mock Members
const mockMembers: Member[] = [
  { id: 'mem-1', name: 'Sarah Chen', email: 'sarah.c@flowtrack.io', role: 'admin', avatar: '👩‍💻', color: '#ec4899' },
  { id: 'mem-2', name: 'Alex Mercer', email: 'alex.m@flowtrack.io', role: 'manager', avatar: '👨‍💻', color: '#3b82f6' },
  { id: 'mem-3', name: 'Emily Watson', email: 'emily.w@flowtrack.io', role: 'developer', avatar: '👩‍🔬', color: '#10b981' },
  { id: 'mem-4', name: 'Marcus Vance', email: 'marcus.v@partner.com', role: 'viewer', avatar: '👨‍💼', color: '#f59e0b' }
];

// Initial Mock Sprints
const mockSprints: Sprint[] = [
  { id: 'spr-1', name: 'Sprint 1: Architecture & Auth', status: 'completed', startDate: '2026-05-01', endDate: '2026-05-14', goal: 'Establish backend boilerplate, database schema, and OAuth2 security flow.' },
  { id: 'spr-2', name: 'Sprint 2: Kanban & Dashboard core', status: 'active', startDate: '2026-05-15', endDate: '2026-05-29', goal: 'Build responsive drag-and-drop workspace UI, timeline trackers, and key metric charts.' },
  { id: 'spr-3', name: 'Sprint 3: Collaboration & Attachments', status: 'planned', startDate: '2026-05-30', endDate: '2026-06-12', goal: 'Implement file upload components, commenting engine, role access rules, and email digests.' }
];

// Initial Mock Tasks
const mockTasks: Task[] = [
  {
    id: 'tsk-1',
    title: 'Design high-fidelity glassmorphism Kanban UI mockups',
    description: 'Create cohesive design guidelines for dark space UI featuring frosted borders, radiant purple backlights, responsive columns, and springy interactive transitions.',
    status: 'done',
    priority: 'medium',
    dueDate: '2026-05-20',
    assigneeId: 'mem-1',
    sprintId: 'spr-2',
    estimate: 5,
    attachments: [
      { id: 'att-1', name: 'kanban-glow-mock.jpg', type: 'image', size: '1.2 MB', url: '#', uploadedAt: '2026-05-18T10:00:00Z', uploadedBy: 'Sarah Chen' }
    ],
    comments: [
      { id: 'com-1', taskId: 'tsk-1', memberId: 'mem-2', memberName: 'Alex Mercer', memberAvatar: '👨‍💻', content: 'These shadows are gorgeous Sarah! The dark theme elements make the text highly readable.', createdAt: '2026-05-19T09:30:00Z' },
      { id: 'com-2', taskId: 'tsk-1', memberId: 'mem-1', memberName: 'Sarah Chen', memberAvatar: '👩‍💻', content: 'Thanks Alex! I\'m starting the Tailwind CSS layout setup today.', createdAt: '2026-05-19T14:45:00Z' }
    ],
    createdAt: '2026-05-16T08:00:00Z'
  },
  {
    id: 'tsk-2',
    title: 'Setup API Gateway routing and rate limiter configuration',
    description: 'Implement Express gateway routes with strict HTTP header checks, token validations, and Redis-based rate limit rules to prevent brute force requests.',
    status: 'in_progress',
    priority: 'high',
    dueDate: '2026-05-28',
    assigneeId: 'mem-2',
    sprintId: 'spr-2',
    estimate: 8,
    attachments: [],
    comments: [
      { id: 'com-3', taskId: 'tsk-2', memberId: 'mem-3', memberName: 'Emily Watson', memberAvatar: '👩‍🔬', content: 'Alex, make sure we return clean 429 Too Many Requests errors with a customized Retry-After header.', createdAt: '2026-05-25T11:00:00Z' }
    ],
    createdAt: '2026-05-17T09:00:00Z'
  },
  {
    id: 'tsk-3',
    title: 'Refactor client SQL query caching and index optimization',
    description: 'Profile database calls using EXPLAIN ANALYZE. Add composite indexing on user workspace tables and implement Redis cache TTLs for heavy aggregation queries.',
    status: 'review',
    priority: 'high',
    dueDate: '2026-05-27',
    assigneeId: 'mem-3',
    sprintId: 'spr-2',
    estimate: 8,
    attachments: [
      { id: 'att-2', name: 'query_explain_output.txt', type: 'document', size: '24 KB', url: '#', uploadedAt: '2026-05-26T15:30:00Z', uploadedBy: 'Emily Watson' }
    ],
    comments: [],
    createdAt: '2026-05-18T10:00:00Z'
  },
  {
    id: 'tsk-4',
    title: 'Perform cross-site scripting (XSS) penetration audits',
    description: 'Write custom automation security scripts checking form inputs, query params, HTML render routines, and content security headers to secure browser pages.',
    status: 'backlog',
    priority: 'urgent',
    dueDate: '2026-06-05',
    assigneeId: null,
    sprintId: 'spr-3',
    estimate: 13,
    attachments: [],
    comments: [],
    createdAt: '2026-05-19T11:00:00Z'
  },
  {
    id: 'tsk-5',
    title: 'Draft client interactive sprint velocity reports',
    description: 'Design beautiful, dynamic dashboard summaries showing team sprint history, story points burned, bug rates, and rolling velocity estimations.',
    status: 'todo',
    priority: 'low',
    dueDate: '2026-05-29',
    assigneeId: 'mem-1',
    sprintId: 'spr-2',
    estimate: 3,
    attachments: [],
    comments: [],
    createdAt: '2026-05-20T08:00:00Z'
  },
  {
    id: 'tsk-6',
    title: 'Design workspace email notification templates',
    description: 'Create elegant HTML layouts for task assignments, nearing due dates, mention highlights, and general workspace activities.',
    status: 'todo',
    priority: 'low',
    dueDate: '2026-06-02',
    assigneeId: 'mem-3',
    sprintId: 'spr-3',
    estimate: 2,
    attachments: [],
    comments: [],
    createdAt: '2026-05-20T09:30:00Z'
  },
  {
    id: 'tsk-7',
    title: 'Integrate AWS S3 multipart asset uploads',
    description: 'Code reliable serverless attachment uploads with progress bar reports, signed secure download tokens, and auto-virus clean scans.',
    status: 'backlog',
    priority: 'medium',
    dueDate: '2026-06-10',
    assigneeId: null,
    sprintId: 'spr-3',
    estimate: 5,
    attachments: [],
    comments: [],
    createdAt: '2026-05-21T08:00:00Z'
  }
];

// Initial Mock Activities
const mockActivities: Activity[] = [
  { id: 'act-1', taskId: 'tsk-1', taskTitle: 'Design high-fidelity glassmorphism Kanban UI mockups', memberId: 'mem-1', memberName: 'Sarah Chen', memberAvatar: '👩‍💻', type: 'create', details: 'created the task', createdAt: '2026-05-16T08:00:00Z' },
  { id: 'act-2', taskId: 'tsk-1', taskTitle: 'Design high-fidelity glassmorphism Kanban UI mockups', memberId: 'mem-1', memberName: 'Sarah Chen', memberAvatar: '👩‍💻', type: 'assign', details: 'assigned the task to Sarah Chen', createdAt: '2026-05-16T08:05:00Z' },
  { id: 'act-3', taskId: 'tsk-2', taskTitle: 'Setup API Gateway routing and rate limiter configuration', memberId: 'mem-2', memberName: 'Alex Mercer', memberAvatar: '👨‍💻', type: 'create', details: 'created the task', createdAt: '2026-05-17T09:00:00Z' },
  { id: 'act-4', taskId: 'tsk-1', taskTitle: 'Design high-fidelity glassmorphism Kanban UI mockups', memberId: 'mem-2', memberName: 'Alex Mercer', memberAvatar: '👨‍💻', type: 'comment', details: 'added a comment: "These shadows are gorgeous Sarah!..."', createdAt: '2026-05-19T09:30:00Z' },
  { id: 'act-5', taskId: 'tsk-3', taskTitle: 'Refactor client SQL query caching and index optimization', memberId: 'mem-3', memberName: 'Emily Watson', memberAvatar: '👩‍🔬', type: 'attachment', details: 'uploaded file query_explain_output.txt', createdAt: '2026-05-26T15:30:00Z' },
  { id: 'act-6', taskId: 'tsk-1', taskTitle: 'Design high-fidelity glassmorphism Kanban UI mockups', memberId: 'mem-1', memberName: 'Sarah Chen', memberAvatar: '👩‍💻', type: 'move', details: 'completed this task', createdAt: '2026-05-27T10:00:00Z' }
];

// Initial Mock Notifications
const mockNotifications: Notification[] = [
  { id: 'not-1', text: 'Alex Mercer assigned you to Setup API Gateway routing', type: 'info', read: false, createdAt: '2026-05-27T14:00:00Z' },
  { id: 'not-2', text: 'Task "Design high-fidelity glassmorphism Kanban UI mockups" was completed successfully!', type: 'success', read: false, createdAt: '2026-05-27T10:00:00Z' },
  { id: 'not-3', text: 'Task "Refactor client SQL query caching" is pending review before Sprint deadline', type: 'alert', read: true, createdAt: '2026-05-26T15:30:00Z' }
];

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Load initial data from localStorage if exists, else seed default mocks
  const [tasks, setTasks] = useState<Task[]>(() => {
    const saved = localStorage.getItem('flowtrack_tasks');
    return saved ? JSON.parse(saved) : mockTasks;
  });

  const [members] = useState<Member[]>(mockMembers);
  
  const [sprints, setSprints] = useState<Sprint[]>(() => {
    const saved = localStorage.getItem('flowtrack_sprints');
    return saved ? JSON.parse(saved) : mockSprints;
  });

  const [activities, setActivities] = useState<Activity[]>(() => {
    const saved = localStorage.getItem('flowtrack_activities');
    return saved ? JSON.parse(saved) : mockActivities;
  });

  const [notifications, setNotifications] = useState<Notification[]>(() => {
    const saved = localStorage.getItem('flowtrack_notifications');
    return saved ? JSON.parse(saved) : mockNotifications;
  });

  // Default logged in user (Sarah - Admin)
  const [activeUser, setActiveUser] = useState<Member>(() => {
    const saved = localStorage.getItem('flowtrack_active_user');
    return saved ? JSON.parse(saved) : mockMembers[0];
  });

  // Sync state to LocalStorage
  useEffect(() => {
    localStorage.setItem('flowtrack_tasks', JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem('flowtrack_sprints', JSON.stringify(sprints));
  }, [sprints]);

  useEffect(() => {
    localStorage.setItem('flowtrack_activities', JSON.stringify(activities));
  }, [activities]);

  useEffect(() => {
    localStorage.setItem('flowtrack_notifications', JSON.stringify(notifications));
  }, [notifications]);

  useEffect(() => {
    localStorage.setItem('flowtrack_active_user', JSON.stringify(activeUser));
  }, [activeUser]);

  // Derived Active Sprint
  const activeSprint = sprints.find(s => s.status === 'active') || null;

  // Actions
  const changeActiveUser = (memberId: string) => {
    const user = members.find(m => m.id === memberId);
    if (user) {
      setActiveUser(user);
    }
  };

  const logActivity = (taskId: string, taskTitle: string, type: Activity['type'], details: string) => {
    const newActivity: Activity = {
      id: `act-${Date.now()}`,
      taskId,
      taskTitle,
      memberId: activeUser.id,
      memberName: activeUser.name,
      memberAvatar: activeUser.avatar,
      type,
      details,
      createdAt: new Date().toISOString()
    };
    setActivities(prev => [newActivity, ...prev]);
  };

  const triggerNotification = (text: string, type: Notification['type']) => {
    const newNotif: Notification = {
      id: `not-${Date.now()}`,
      text,
      type,
      read: false,
      createdAt: new Date().toISOString()
    };
    setNotifications(prev => [newNotif, ...prev]);
  };

  const addTask = (taskData: Omit<Task, 'id' | 'createdAt' | 'comments' | 'attachments'>) => {
    const newTaskId = `tsk-${Date.now()}`;
    const newTask: Task = {
      ...taskData,
      id: newTaskId,
      comments: [],
      attachments: [],
      createdAt: new Date().toISOString()
    };
    
    setTasks(prev => [newTask, ...prev]);
    logActivity(newTaskId, newTask.title, 'create', 'created this task');
    triggerNotification(`New task created: "${newTask.title}"`, 'success');
  };

  const updateTaskStatus = (taskId: string, status: TaskStatus) => {
    setTasks(prev => prev.map(task => {
      if (task.id === taskId) {
        if (task.status === status) return task;
        
        // Log activity and emit notifications
        const statusClean = status.replace('_', ' ').toUpperCase();
        logActivity(taskId, task.title, 'move', `moved task to ${statusClean}`);
        triggerNotification(`Task "${task.title}" status updated to ${statusClean}`, 'info');
        
        return { ...task, status };
      }
      return task;
    }));
  };

  const updateTaskDetails = (taskId: string, updates: Partial<Task>) => {
    setTasks(prev => prev.map(task => {
      if (task.id === taskId) {
        logActivity(taskId, task.title, 'assign', 'edited task parameters');
        return { ...task, ...updates };
      }
      return task;
    }));
  };

  const deleteTask = (taskId: string) => {
    const taskToDelete = tasks.find(t => t.id === taskId);
    if (!taskToDelete) return;
    
    setTasks(prev => prev.filter(t => t.id !== taskId));
    triggerNotification(`Task "${taskToDelete.title}" deleted`, 'alert');
  };

  const addComment = (taskId: string, content: string) => {
    const newCommentId = `com-${Date.now()}`;
    const newComment: Comment = {
      id: newCommentId,
      taskId,
      memberId: activeUser.id,
      memberName: activeUser.name,
      memberAvatar: activeUser.avatar,
      content,
      createdAt: new Date().toISOString()
    };

    setTasks(prev => prev.map(task => {
      if (task.id === taskId) {
        logActivity(taskId, task.title, 'comment', `added comment: "${content.substring(0, 30)}${content.length > 30 ? '...' : ''}"`);
        
        // If assignee exists and is not current user, notify them
        if (task.assigneeId && task.assigneeId !== activeUser.id) {
          const assignee = members.find(m => m.id === task.assigneeId);
          if (assignee) {
            triggerNotification(`${activeUser.name} commented on task "${task.title}": "${content.substring(0, 40)}..."`, 'info');
          }
        }
        
        return {
          ...task,
          comments: [...task.comments, newComment]
        };
      }
      return task;
    }));
  };

  const assignTask = (taskId: string, assigneeId: string | null) => {
    setTasks(prev => prev.map(task => {
      if (task.id === taskId) {
        if (task.assigneeId === assigneeId) return task;
        
        const assignee = members.find(m => m.id === assigneeId);
        const name = assignee ? assignee.name : 'Unassigned';
        
        logActivity(taskId, task.title, 'assign', `assigned task to ${name}`);
        
        if (assigneeId && assigneeId !== activeUser.id) {
          triggerNotification(`You assigned "${task.title}" to ${name}`, 'info');
        }
        
        return { ...task, assigneeId };
      }
      return task;
    }));
  };

  const createSprint = (sprintData: Omit<Sprint, 'id'>) => {
    const newSprint: Sprint = {
      ...sprintData,
      id: `spr-${Date.now()}`
    };

    // If new sprint is active, mark all other active sprints as planned/completed
    setSprints(prev => {
      let updated = prev;
      if (newSprint.status === 'active') {
        updated = prev.map(s => s.status === 'active' ? { ...s, status: 'completed' } : s);
      }
      return [...updated, newSprint];
    });

    triggerNotification(`Sprint "${newSprint.name}" created!`, 'success');
  };

  const addAttachment = (taskId: string, file: Omit<Attachment, 'id' | 'uploadedAt' | 'uploadedBy'>) => {
    const newAttach: Attachment = {
      ...file,
      id: `att-${Date.now()}`,
      uploadedAt: new Date().toISOString(),
      uploadedBy: activeUser.name
    };

    setTasks(prev => prev.map(task => {
      if (task.id === taskId) {
        logActivity(taskId, task.title, 'attachment', `uploaded file: ${file.name}`);
        return {
          ...task,
          attachments: [...task.attachments, newAttach]
        };
      }
      return task;
    }));
  };

  const removeAttachment = (taskId: string, attachmentId: string) => {
    setTasks(prev => prev.map(task => {
      if (task.id === taskId) {
        const file = task.attachments.find(a => a.id === attachmentId);
        logActivity(taskId, task.title, 'attachment', `deleted file: ${file ? file.name : 'unknown'}`);
        return {
          ...task,
          attachments: task.attachments.filter(a => a.id !== attachmentId)
        };
      }
      return task;
    }));
  };

  const markNotificationRead = (notifId: string) => {
    setNotifications(prev => prev.map(n => n.id === notifId ? { ...n, read: true } : n));
  };

  const clearAllNotifications = () => {
    setNotifications([]);
  };

  const resetDemoData = () => {
    localStorage.removeItem('flowtrack_tasks');
    localStorage.removeItem('flowtrack_sprints');
    localStorage.removeItem('flowtrack_activities');
    localStorage.removeItem('flowtrack_notifications');
    localStorage.removeItem('flowtrack_active_user');
    
    setTasks(mockTasks);
    setSprints(mockSprints);
    setActivities(mockActivities);
    setNotifications(mockNotifications);
    setActiveUser(mockMembers[0]);
    
    triggerNotification('Application environment reset to pre-seeded mock details!', 'success');
  };

  return (
    <AppContext.Provider value={{
      tasks,
      members,
      sprints,
      activities,
      notifications,
      activeUser,
      activeSprint,
      changeActiveUser,
      addTask,
      updateTaskStatus,
      updateTaskDetails,
      deleteTask,
      addComment,
      assignTask,
      createSprint,
      addAttachment,
      removeAttachment,
      markNotificationRead,
      clearAllNotifications,
      resetDemoData
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
