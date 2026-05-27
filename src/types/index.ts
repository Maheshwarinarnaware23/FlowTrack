export type UserRole = 'admin' | 'manager' | 'developer' | 'viewer';

export interface Member {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar: string; // Emojis or initials or letters
  color: string;  // Background color for visual styling
}

export type Priority = 'low' | 'medium' | 'high' | 'urgent';

export type TaskStatus = 'backlog' | 'todo' | 'in_progress' | 'review' | 'done';

export interface Attachment {
  id: string;
  name: string;
  type: string; // e.g., 'image', 'pdf', 'zip', 'document'
  size: string; // e.g., '2.4 MB'
  url: string;
  uploadedAt: string;
  uploadedBy: string;
}

export interface Comment {
  id: string;
  taskId: string;
  memberId: string;
  memberName: string;
  memberAvatar: string;
  content: string;
  createdAt: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: Priority;
  dueDate: string; // ISO format or YYYY-MM-DD
  assigneeId: string | null;
  sprintId: string | null;
  estimate: number; // Story points, e.g. 1, 2, 3, 5, 8, 13
  attachments: Attachment[];
  comments: Comment[];
  createdAt: string;
}

export interface Activity {
  id: string;
  taskId: string;
  taskTitle: string;
  memberId: string;
  memberName: string;
  memberAvatar: string;
  type: 'create' | 'move' | 'comment' | 'assign' | 'attachment' | 'sprint';
  details: string; // Description of the activity e.g., "moved task to In Progress"
  createdAt: string;
}

export interface Sprint {
  id: string;
  name: string;
  status: 'active' | 'completed' | 'planned';
  startDate: string;
  endDate: string;
  goal: string;
}

export interface Notification {
  id: string;
  text: string;
  type: 'alert' | 'success' | 'info';
  read: boolean;
  createdAt: string;
}
